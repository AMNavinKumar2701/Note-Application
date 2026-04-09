const bcrypt = require('bcryptjs')
const User = require('../model/userSchema')
const Otp = require('../model/otpSchema')
const logger = require('../utils/logger')

// Generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString()

// ─── REGISTER PAGE ───────────────────────────────────────
exports.registerPage = (req, res) => {
    res.render('auth/register', { title: 'Register' })
}

// ─── REGISTER ────────────────────────────────────────────
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        const existing = await User.findOne({ email })
        if (existing) {
            logger.warn(`Register failed - email already exists: ${email}`)
            return res.render('auth/register', {
                title: 'Register',
                error: 'Email already registered. Please login.'
            })
        }

        const hashed = await bcrypt.hash(password, 10)
        await User.create({ name, email, password: hashed })

        // Generate & store OTP
        const otp = generateOtp()
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 min
        await Otp.deleteMany({ email }) // clear old OTPs
        await Otp.create({ email, otp, expiresAt })

        // In dev: log the OTP via Winston
        logger.info(`OTP for ${email} → ${otp}`)

        res.render('auth/verifyOtp', {
            title: 'Verify OTP',
            email,
            devOtp: otp  // shown in dev UI for testing
        })
    } catch (err) {
        logger.error(`Register error: ${err.message}`)
        res.render('auth/register', { title: 'Register', error: 'Something went wrong.' })
    }
}

// ─── VERIFY OTP PAGE ─────────────────────────────────────
exports.verifyOtpPage = (req, res) => {
    res.render('auth/verifyOtp', { title: 'Verify OTP', email: req.query.email })
}

// ─── VERIFY OTP ──────────────────────────────────────────
exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body

        const record = await Otp.findOne({ email })

        if (!record) {
            logger.warn(`OTP verify failed - no OTP found for: ${email}`)
            return res.render('auth/verifyOtp', {
                title: 'Verify OTP',
                email,
                error: 'OTP expired or not found. Register again.'
            })
        }

        if (record.otp !== otp.trim()) {
            logger.warn(`OTP verify failed - wrong OTP for: ${email}`)
            return res.render('auth/verifyOtp', {
                title: 'Verify OTP',
                email,
                error: 'Invalid OTP. Try again.'
            })
        }

        if (new Date() > record.expiresAt) {
            await Otp.deleteMany({ email })
            logger.warn(`OTP expired for: ${email}`)
            return res.render('auth/verifyOtp', {
                title: 'Verify OTP',
                email,
                error: 'OTP has expired. Register again.'
            })
        }

        await User.findOneAndUpdate({ email }, { isVerified: true })
        await Otp.deleteMany({ email })

        logger.info(`Email verified successfully: ${email}`)
        res.redirect('/auth/login?verified=true')
    } catch (err) {
        logger.error(`OTP verify error: ${err.message}`)
        res.render('auth/verifyOtp', { title: 'Verify OTP', email: req.body.email, error: 'Something went wrong.' })
    }
}

// ─── LOGIN PAGE ──────────────────────────────────────────
exports.loginPage = (req, res) => {
    const verified = req.query.verified === 'true'
    const loginRequired = req.query.msg === 'login_required'
    res.render('auth/login', { title: 'Login', verified, loginRequired })
}

// ─── LOGIN ────────────────────────────────────────────────
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            logger.warn(`Login failed - user not found: ${email}`)
            return res.render('auth/login', { title: 'Login', error: 'Invalid email or password.' })
        }

        if (!user.isVerified) {
            logger.warn(`Login failed - email not verified: ${email}`)
            return res.render('auth/login', { title: 'Login', error: 'Please verify your email first.' })
        }

        const match = await bcrypt.compare(password, user.password)
        if (!match) {
            logger.warn(`Login failed - wrong password for: ${email}`)
            return res.render('auth/login', { title: 'Login', error: 'Invalid email or password.' })
        }

        req.session.userId = user._id
        req.session.userName = user.name

        logger.info(`User logged in: ${email}`)
        res.redirect('/')
    } catch (err) {
        logger.error(`Login error: ${err.message}`)
        res.render('auth/login', { title: 'Login', error: 'Something went wrong.' })
    }
}

// ─── LOGOUT ───────────────────────────────────────────────
exports.logout = (req, res) => {
    const email = req.session.userName
    req.session.destroy()
    logger.info(`User logged out: ${email}`)
    res.redirect('/auth/login')
}

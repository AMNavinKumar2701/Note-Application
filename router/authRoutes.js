const { Router } = require('express')
const router = Router()
const auth = require('../controllers/authController')

router.get('/register', auth.registerPage)
router.post('/register', auth.register)

router.get('/verify-otp', auth.verifyOtpPage)
router.post('/verify-otp', auth.verifyOtp)

router.get('/login', auth.loginPage)
router.post('/login', auth.login)

router.get('/logout', auth.logout)

module.exports = router

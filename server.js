const express = require('express')
const mongoose = require('mongoose')
const session = require('express-session')
const { engine } = require('express-handlebars')
const { PORT, MONGODB_URL, SESSION_SECRET } = require('./config/config')
const logger = require('./utils/logger')
const authMiddleware = require('./middleware/authMiddleware')
const noteRoutes = require('./router/noteRoutes')
const authRoutes = require('./router/authRoutes')
const noteController = require('./controllers/noteController')

const app = express()

// ─── MIDDLEWARE ───────────────────────────────────────────
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static('public'))

app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}))

// ─── INJECT SESSION INTO ALL VIEWS ───────────────────────
app.use((req, res, next) => {
    res.locals.isLoggedIn = !!req.session.userId
    res.locals.userName = req.session.userName || null
    next()
})

// ─── HANDLEBARS ───────────────────────────────────────────
app.engine('handlebars', engine({
    helpers: {
        eq: (a, b) => a === b
    }
}))
app.set('view engine', 'handlebars')

// ─── ROUTES ───────────────────────────────────────────────
app.get('/', authMiddleware, noteController.home)

app.use('/auth', authRoutes)
app.use('/api', noteRoutes)

// ─── DB + SERVER ──────────────────────────────────────────
const connectDb = async () => {
    await mongoose.connect(MONGODB_URL)
    logger.info('MongoDB connected')
    app.listen(PORT, () => logger.info(`Server running on http://localhost:${PORT}`))
}

connectDb().catch(err => logger.error(`DB connection failed: ${err.message}`))

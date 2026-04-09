const { Router } = require('express')
const router = Router()
const controller = require('../controllers/noteController')
const authMiddleware = require('../middleware/authMiddleware')

// All note routes are protected
router.use(authMiddleware)

router.get('/addNote', controller.addNotePage)
router.get('/allNotes', controller.allNotes)
router.get('/edit/:id', controller.editPage)

router.post('/addNote', controller.createNote)
router.post('/edit/:id', controller.updateNote)
router.get('/delete/:id', controller.deleteNote)

// Must be last
router.get('/:id', controller.singleNote)

module.exports = router

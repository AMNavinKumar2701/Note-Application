const mongoose = require('mongoose')
const Note = require('../model/noteSchema')
const logger = require('../utils/logger')

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id)

// Home
exports.home = (req, res) => {
    res.render('home', {
        title: 'Home',
        userName: req.session.userName
    })
}

// Add Note Page
exports.addNotePage = (req, res) => {
    res.render('noteApp/addNote', { title: 'Add Note' })
}

// Create Note
exports.createNote = async (req, res) => {
    try {
        await Note.create({ ...req.body, userId: req.session.userId })
        logger.info(`Note created by user: ${req.session.userId}`)
        res.redirect('/api/allNotes')
    } catch (err) {
        logger.error(`Create note error: ${err.message}`)
        res.render('noteApp/addNote', { title: 'Add Note', error: 'Failed to create note.' })
    }
}

// Get All Notes
exports.allNotes = async (req, res) => {
    const payload = await Note.find({ userId: req.session.userId }).lean()
    res.render('noteApp/allNotes', { title: 'All Notes', payload })
}

// Single Note
exports.singleNote = async (req, res) => {
    if (!isValidId(req.params.id)) return res.redirect('/api/allNotes')
    const payload = await Note.findOne({ _id: req.params.id, userId: req.session.userId }).lean()
    if (!payload) return res.redirect('/api/allNotes')
    res.render('noteApp/singleNote', { title: payload.noteName, payload })
}

// Edit Page
exports.editPage = async (req, res) => {
    if (!isValidId(req.params.id)) return res.redirect('/api/allNotes')
    const payload = await Note.findOne({ _id: req.params.id, userId: req.session.userId }).lean()
    if (!payload) return res.redirect('/api/allNotes')
    res.render('noteApp/editNote', { title: 'Edit Note', payload })
}

// Update Note
exports.updateNote = async (req, res) => {
    if (!isValidId(req.params.id)) return res.redirect('/api/allNotes')
    await Note.findOneAndUpdate({ _id: req.params.id, userId: req.session.userId }, req.body)
    logger.info(`Note updated: ${req.params.id}`)
    res.redirect('/api/allNotes')
}

// Delete Note
exports.deleteNote = async (req, res) => {
    await Note.findOneAndDelete({ _id: req.params.id, userId: req.session.userId })
    logger.info(`Note deleted: ${req.params.id}`)
    res.redirect('/api/allNotes')
}

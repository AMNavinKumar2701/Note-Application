const { Schema, model } = require('mongoose')

const NoteSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    noteId: { type: String, required: true },
    noteName: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, required: true, enum: ['active', 'inactive'] }
}, { timestamps: true })

module.exports = model('Note', NoteSchema)

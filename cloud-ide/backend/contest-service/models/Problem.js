const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  testCases: [{
    input: String,
    expectedOutput: String
  }],
  points: { type: Number, default: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Problem', problemSchema);

const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  }
});

const mathExerciseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  educationLevel: {
    type: String,
    required: true,
  },
  topic: {
    type: String,
    required: true,
  },
  problem: {
    type: String,
    required: true,
  },
  options: [{
    type: String,
    required: true,
  }],
  correctAnswer: {
    type: String,
    required: true,
  },
  steps: [stepSchema]
}, { timestamps: true });

module.exports = mongoose.model('MathExercise', mathExerciseSchema);

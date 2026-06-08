const mongoose = require('mongoose');

const userVocabularySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  word: {
    type: String,
    required: true,
  },
  pronunciation: String,
  definition: String,
  example: String,
  difficulty: String,
  nextReviewDate: {
    type: Date,
    default: Date.now,
  },
  interval: {
    type: Number,
    default: 0,
  },
  repetition: {
    type: Number,
    default: 0,
  },
  easeFactor: {
    type: Number,
    default: 2.5,
  },
}, { timestamps: true });

module.exports = mongoose.model('UserVocabulary', userVocabularySchema);

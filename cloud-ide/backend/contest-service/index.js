const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

// Load .env from root or local
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config();

const stringSimilarity = require('string-similarity');
const Problem = require('./models/Problem');
const Submission = require('./models/Submission');

const app = express();
const PORT = process.env.PORT || 5004;

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Get all problems
app.get('/problems', async (req, res) => {
  try {
    const problems = await Problem.find();
    res.json(problems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit solution
app.post('/submit', async (req, res) => {
  const { userId, problemId, code, language } = req.body;
  
  try {
    const otherSubmissions = await Submission.find({ problemId, userId: { $ne: userId } });
    let maxSimilarity = 0;
    if (otherSubmissions.length > 0) {
      const similarities = otherSubmissions.map(s => stringSimilarity.compareTwoStrings(code, s.code));
      maxSimilarity = Math.max(...similarities);
    }

    const status = Math.random() > 0.3 ? 'Accepted' : 'Wrong Answer';
    const score = status === 'Accepted' ? 100 : 0;

    const submission = new Submission({
      userId,
      problemId,
      code,
      language,
      status,
      score,
      plagiarismScore: Math.round(maxSimilarity * 100)
    });

    await submission.save();
    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get leaderboard
app.get('/leaderboard', async (req, res) => {
  try {
    const leaderboard = await Submission.aggregate([
      { $group: { _id: '$userId', totalScore: { $sum: '$score' } } },
      { $sort: { totalScore: -1 } },
      { $limit: 10 }
    ]);
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user submissions
app.get('/submissions/:userId', async (req, res) => {
  try {
    const submissions = await Submission.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cloud-ide';


mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB');
    app.listen(PORT, () => console.log(`Contest Service is now listening on port ${PORT}`));
  })
  .catch(err => {
    console.error('CRITICAL: MongoDB connection failed for Contest Service!');
    app.listen(PORT, () => console.log(`Contest Service started (without DB) on port ${PORT}`));
  });

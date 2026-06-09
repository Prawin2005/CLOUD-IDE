const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_mock');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());

const jwt = require('jsonwebtoken');

app.post('/create-subscription', async (req, res) => {
  const { plan } = req.body;
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    // In a real app, you'd create a Stripe session or subscription for the decoded.id
    res.json({
      message: `Subscription to ${plan} plan successful for user ${decoded.id}!`,
      sessionId: 'session_mock_123'
    });
  } catch (error) {
    res.status(401).json({ error: 'Token is not valid' });
  }
});

app.listen(PORT, () => console.log(`Payment Service running on port ${PORT}`));

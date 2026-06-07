const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_mock');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());

app.post('/create-subscription', async (req, res) => {
  const { plan } = req.body;
  
  try {
    // In a real app, you'd create a Stripe session or subscription
    res.json({
      message: `Subscription to ${plan} plan successful!`,
      sessionId: 'session_mock_123'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`Payment Service running on port ${PORT}`));

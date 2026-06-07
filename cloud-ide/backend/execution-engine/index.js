const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const ContainerManager = require('./services/ContainerManager');

const app = express();

// Explicitly handle CORS for all routes
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
}));

app.use(express.json());

// Handle preflight explicitly just in case
app.options('*', cors());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Initialize persistent containers
ContainerManager.init().then(() => {
  console.log('[BACKEND] Persistent containers ready');
});

// HTTP Execution Endpoint
app.post('/api/execute', async (req, res) => {
  const { language, code, userInput } = req.body;
  console.log(`[REQUEST] Executing: ${language}`);
  
  if (!language || !code) {
    return res.status(400).json({ error: 'Language and code are required' });
  }

  try {
    const output = await ContainerManager.executeCode(language, code, userInput || '');
    res.json({ output });
  } catch (err) {
    console.error(`[ERROR] Execution failed for ${language}:`, err);
    res.status(500).json({ error: err.message || 'Internal Execution Error' });
  }
});

const PORT = 5002;
server.listen(PORT, () => console.log(`Execution Engine on port ${PORT}`));

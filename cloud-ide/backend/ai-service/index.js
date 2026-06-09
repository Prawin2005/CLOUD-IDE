const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:3001'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
}));
app.use(express.json({ limit: '2mb' }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

let groq;
try {
  if (process.env.GROQ_API_KEY) {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
} catch (e) {
  console.error('[AI Service] Failed to initialize Groq SDK:', e.message);
}

// Helper to perform Gemini API calls with exponential backoff and model fallbacks
async function callGemini(modelParams, execute, retries = 3, initialDelay = 1000) {
  const modelsToTry = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-2.0-flash'];
  let lastError = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const model = genAI.getGenerativeModel({
          ...modelParams,
          model: modelName
        });
        return await execute(model);
      } catch (err) {
        lastError = err;
        const errMsg = err.message || '';
        const isTransient = errMsg.includes('503') || 
                            errMsg.includes('504') || 
                            errMsg.includes('429') ||
                            errMsg.includes('Service Unavailable') || 
                            errMsg.includes('Gateway Timeout') ||
                            errMsg.includes('Too Many Requests') ||
                            errMsg.includes('high demand');
        
        if (isTransient && attempt < retries - 1) {
          const delay = initialDelay * Math.pow(2, attempt);
          console.warn(`[AI Service] Gemini API returned transient error on model ${modelName}. Retrying attempt ${attempt + 1}/${retries} in ${delay}ms... Error: ${errMsg}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        console.warn(`[AI Service] Model ${modelName} failed. Error: ${errMsg}. Trying fallback model if available...`);
        break; // break the attempt loop to try the next model
      }
    }
  }

  throw lastError || new Error('All fallback models failed');
}

// ─── Groq Fallback Helpers ───────────────────────────────────────────────────
async function callGroqReview(prompt) {
  if (!groq) throw new Error('Groq is not configured');
  
  const models = ['llama-3.3-70b-specdec', 'llama-3.3-70b-versatile', 'mixtral-8x7b-32768'];
  let lastError;
  
  for (const model of models) {
    try {
      console.log(`[AI Review] Attempting review with Groq model: ${model}`);
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
      });
      const rawText = chatCompletion.choices[0].message.content.trim();
      return JSON.parse(rawText);
    } catch (err) {
      console.warn(`[AI Review] Groq model ${model} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('All Groq models failed');
}

async function callGroqChat(message, history, systemInstruction) {
  if (!groq) throw new Error('Groq is not configured');
  
  const messages = [
    { role: "system", content: systemInstruction }
  ];
  
  for (const msg of history || []) {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.text
    });
  }
  
  messages.push({ role: "user", content: message });
  
  const models = ['llama-3.3-70b-specdec', 'llama-3.3-70b-versatile', 'mixtral-8x7b-32768'];
  let lastError;
  
  for (const model of models) {
    try {
      console.log(`[AI Chat] Attempting chat with Groq model: ${model}`);
      const chatCompletion = await groq.chat.completions.create({
        messages,
        model,
        temperature: 0.7,
      });
      return chatCompletion.choices[0].message.content;
    } catch (err) {
      console.warn(`[AI Chat] Groq model ${model} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('All Groq models failed');
}

async function callGroqPlagiarism(prompt) {
  if (!groq) throw new Error('Groq is not configured');
  
  const models = ['llama-3.3-70b-specdec', 'llama-3.3-70b-versatile', 'mixtral-8x7b-32768'];
  let lastError;
  
  for (const model of models) {
    try {
      console.log(`[AI Plagiarism] Attempting scan with Groq model: ${model}`);
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model,
        temperature: 0.1,
        response_format: { type: "json_object" }
      });
      return JSON.parse(chatCompletion.choices[0].message.content.trim());
    } catch (err) {
      console.warn(`[AI Plagiarism] Groq model ${model} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('All Groq models failed');
}

async function callGroqInterviewHint(prompt) {
  if (!groq) throw new Error('Groq is not configured');
  
  const models = ['llama-3.3-70b-specdec', 'llama-3.3-70b-versatile', 'mixtral-8x7b-32768'];
  let lastError;
  
  for (const model of models) {
    try {
      console.log(`[AI Interview] Attempting hint with Groq model: ${model}`);
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model,
        temperature: 0.5,
      });
      return chatCompletion.choices[0].message.content.trim();
    } catch (err) {
      console.warn(`[AI Interview Hint] Groq model ${model} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('All Groq models failed');
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'ai-service', model: 'gemini-2.5-flash', hasGroqFallback: !!groq }));

// ─── Structured Code Review ───────────────────────────────────────────────────
app.post('/review', async (req, res) => {
  const { code, language } = req.body;

  if (!code || code.trim() === '') {
    return res.status(400).json({ error: 'Code is required' });
  }

  const lang = language || 'unknown';
  const MAX_CODE_LENGTH = 15000;
  const trimmedCode = code.length > MAX_CODE_LENGTH
    ? code.substring(0, MAX_CODE_LENGTH) + '\n... [truncated for review]'
    : code;

  const prompt = `You are a senior software engineer and security expert performing a thorough code review.
You MUST respond with ONLY valid JSON — no markdown fences, no backticks, no explanation outside the JSON object.

Return this exact JSON schema:

{
  "score": <integer 0-100>,
  "grade": "<A+|A|B|C|D|F>",
  "summary": "<2-4 sentence overall summary of the code quality>",
  "issues": [
    {
      "id": "<unique id like issue-1>",
      "severity": "<High|Medium|Low>",
      "category": "<Bug|Security|Performance|Style|Maintainability|Logic>",
      "title": "<short issue title>",
      "description": "<detailed explanation>",
      "line": <line number or null>,
      "snippet": "<relevant code snippet or null>",
      "fix": "<concrete fix recommendation>"
    }
  ],
  "optimizedCode": "<full optimized version of the code, or null if no improvements needed>",
  "securityAnalysis": {
    "safe": <true|false>,
    "vulnerabilities": [
      {
        "name": "<vulnerability name>",
        "severity": "<High|Medium|Low>",
        "description": "<description>",
        "recommendation": "<how to fix>"
      }
    ]
  },
  "performanceImprovements": [
    {
      "title": "<improvement title>",
      "description": "<detailed description>",
      "impact": "<High|Medium|Low>"
    }
  ],
  "bestPractices": [
    {
      "passed": <true|false>,
      "rule": "<rule name>",
      "note": "<explanation>"
    }
  ]
}

Now review the following ${lang} code:

\`\`\`${lang}
${trimmedCode}
\`\`\``;

  try {
    const result = await callGemini({
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "integer" },
            grade: { type: "string" },
            summary: { type: "string" },
            issues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  severity: { type: "string" },
                  category: { type: "string" },
                  title: { type: "string" },
                  description: { type: "string" },
                  line: { type: "integer" },
                  snippet: { type: "string" },
                  fix: { type: "string" }
                },
                required: ["id", "severity", "category", "title", "description", "fix"]
              }
            },
            optimizedCode: { type: "string" },
            securityAnalysis: {
              type: "object",
              properties: {
                safe: { type: "boolean" },
                vulnerabilities: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      severity: { type: "string" },
                      description: { type: "string" },
                      recommendation: { type: "string" }
                    },
                    required: ["name", "severity", "description", "recommendation"]
                  }
                }
              },
              required: ["safe"]
            },
            performanceImprovements: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  impact: { type: "string" }
                },
                required: ["title", "description", "impact"]
              }
            },
            bestPractices: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  passed: { type: "boolean" },
                  rule: { type: "string" },
                  note: { type: "string" }
                },
                required: ["passed", "rule", "note"]
              }
            }
          },
          required: ["score", "grade", "summary", "issues", "securityAnalysis", "performanceImprovements", "bestPractices"]
        }
      },
    }, async (model) => {
      return await model.generateContent(prompt);
    });
    const rawText = result.response.text().trim();

    // Strip any accidental markdown fences
    const jsonStr = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    let reviewData;
    try {
      reviewData = JSON.parse(jsonStr);
    } catch (parseErr) {
      console.error('[AI Review] JSON parse error:', parseErr.message);
      console.error('[AI Review] Raw (first 500 chars):', rawText.substring(0, 500));
      return res.json({
        score: 50,
        grade: 'C',
        summary: 'Review completed but the response could not be parsed. Please try again.',
        issues: [],
        optimizedCode: null,
        securityAnalysis: { safe: true, vulnerabilities: [] },
        performanceImprovements: [],
        bestPractices: [],
        rawReview: rawText,
      });
    }

    console.log(`[AI Review] ✅ Reviewed ${lang} code — Score: ${reviewData.score}, Grade: ${reviewData.grade}`);
    res.json(reviewData);

  } catch (error) {
    console.error('[AI Review] Gemini API error:', error.message);
    try {
      console.log('[AI Review] Falling back to Groq...');
      const groqResponse = await callGroqReview(prompt);
      console.log(`[AI Review] ✅ Reviewed ${lang} code via Groq — Score: ${groqResponse.score}, Grade: ${groqResponse.grade}`);
      res.json(groqResponse);
    } catch (groqError) {
      console.error('[AI Review] Groq fallback failed:', groqError.message);
      res.status(500).json({ error: error.message || 'Failed to perform code review' });
    }
  }
});

// ─── AI Chat ──────────────────────────────────────────────────────────────────
app.post('/chat', async (req, res) => {
  const { message, history, code, language } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const lang = language || 'unknown';
    const activeCodeContext = code && code.trim() !== ''
      ? `The user is currently viewing/editing this code in the IDE:
\`\`\`${lang}
${code}
\`\`\``
      : 'No code is currently loaded in the editor.';

    const systemInstruction = `You are an expert AI programming assistant and debugger built into Cloud IDE.
Your goal is to help the user write, explain, optimize, and debug their code.
Provide helpful, concise, and professional responses. Format any code in your reply using markdown blocks.

${activeCodeContext}

Please keep the active code in mind when answering, especially if the user asks questions referring to "this code", "my code", "the function", or asks for debugging help.`;

    // Format chat history to match the Gemini Content structure
    let chatHistory = (history || []).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Ensure the history starts with a 'user' message as required by Gemini
    while (chatHistory.length > 0 && chatHistory[0].role !== 'user') {
      chatHistory.shift();
    }

    const result = await callGemini({
      systemInstruction: systemInstruction
    }, async (model) => {
      const chat = model.startChat({
        history: chatHistory
      });
      return await chat.sendMessage(message);
    });

    const reply = result.response.text();
    res.json({ reply });

  } catch (error) {
    console.error('[AI Chat] Gemini API error:', error.message);
    try {
      console.log('[AI Chat] Falling back to Groq...');
      const reply = await callGroqChat(message, history, systemInstruction);
      res.json({ reply });
    } catch (groqError) {
      console.error('[AI Chat] Groq fallback failed:', groqError.message);
      res.status(500).json({ error: error.message || 'Failed to generate chat response' });
    }
  }
});

// ─── AI Plagiarism Checker ────────────────────────────────────────────────────
app.post('/plagiarism', async (req, res) => {
  const { code, language } = req.body;

  if (!code || code.trim() === '') {
    return res.status(400).json({ error: 'Code is required for scanning' });
  }

  const lang = language || 'unknown';
  const MAX_CODE_LENGTH = 15000;
  const trimmedCode = code.length > MAX_CODE_LENGTH
    ? code.substring(0, MAX_CODE_LENGTH) + '\n... [truncated for scan]'
    : code;

  const prompt = `You are an AI code plagiarism checker and source code forensics engine.
Analyze the following ${lang} code for potential plagiarism, matching templates, public repositories, online tutorials, or AI-generated patterns.

Return ONLY a valid JSON object matching this schema:
{
  "score": <integer 0-100 overall similarity/plagiarism match index>,
  "isPlagiarized": <boolean, true if score >= 50>,
  "aiProbability": <integer 0-100 probability that this was AI generated>,
  "summary": "<2-3 sentence overview of findings>",
  "matches": [
    {
      "source": "<source name or url, e.g. GitHub: microsoft/vscode, StackOverflow, or standard textbook template>",
      "similarity": <integer 0-100 similarity for this specific source>,
      "confidence": "<High|Medium|Low>",
      "lineStart": <integer start line number in user code, or null>,
      "lineEnd": <integer end line number in user code, or null>,
      "snippet": "<exact or highly matching snippet from the source>",
      "explanation": "<detailed explanation of what matched and why>"
    }
  ],
  "styleFingerprint": {
    "namingAnomalies": "<description of variable naming patterns indicating copy-pasted or generic structures>",
    "complexitySignature": "<description of algorithmic structure and complexity compared to standard implementations>"
  }
}

User Code:
\`\`\`${lang}
${trimmedCode}
\`\`\``;

  try {
    const result = await callGemini({
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "integer" },
            isPlagiarized: { type: "boolean" },
            aiProbability: { type: "integer" },
            summary: { type: "string" },
            matches: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  source: { type: "string" },
                  similarity: { type: "integer" },
                  confidence: { type: "string" },
                  lineStart: { type: "integer" },
                  lineEnd: { type: "integer" },
                  snippet: { type: "string" },
                  explanation: { type: "string" }
                },
                required: ["source", "similarity", "confidence", "explanation"]
              }
            },
            styleFingerprint: {
              type: "object",
              properties: {
                namingAnomalies: { type: "string" },
                complexitySignature: { type: "string" }
              },
              required: ["namingAnomalies", "complexitySignature"]
            }
          },
          required: ["score", "isPlagiarized", "aiProbability", "summary", "matches", "styleFingerprint"]
        }
      }
    }, async (model) => {
      return await model.generateContent(prompt);
    });

    const rawText = result.response.text().trim();
    const parsed = JSON.parse(rawText);

    console.log(`[AI Plagiarism] ✅ Scanned ${lang} code — Match Score: ${parsed.score}%, AI Likelihood: ${parsed.aiProbability}%`);
    res.json(parsed);
  } catch (error) {
    console.error('[AI Plagiarism] Gemini API error:', error.message);
    try {
      console.log('[AI Plagiarism] Falling back to Groq...');
      const parsed = await callGroqPlagiarism(prompt);
      console.log(`[AI Plagiarism] ✅ Scanned ${lang} code via Groq — Match Score: ${parsed.score}%`);
      res.json(parsed);
    } catch (groqError) {
      console.error('[AI Plagiarism] Groq fallback failed:', groqError.message);
      res.status(500).json({ error: error.message || 'Failed to perform plagiarism analysis' });
    }
  }
});

// ─── AI Interview Hint Assistant ──────────────────────────────────────────────
app.post('/interview-hint', async (req, res) => {
  const { question, currentCode, language } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'Question details are required' });
  }

  const prompt = `You are a supportive and professional technical interviewer.
The candidate is working on this coding question:
"${question}"

Their current ${language || 'unknown'} editor code is:
\`\`\`${language || ''}
${currentCode || '// No code written yet'}
\`\`\`

Provide a short (2-3 sentences), encouraging, and conceptual hint.
DO NOT provide the direct solution, corrected code, or full answers.
Guide their logical thinking, point out edge cases, or ask a guiding question to help them debug.`;

  try {
    const result = await callGemini({}, async (model) => {
      return await model.generateContent(prompt);
    });
    const hint = result.response.text().trim();

    console.log(`[AI Interview] ✅ Generated hint for: "${question.substring(0, 30)}..."`);
    res.json({ hint });
  } catch (error) {
    console.error('[AI Interview] Gemini API error:', error.message);
    try {
      console.log('[AI Interview] Falling back to Groq...');
      const hint = await callGroqInterviewHint(prompt);
      res.json({ hint });
    } catch (groqError) {
      console.error('[AI Interview Hint] Groq fallback failed:', groqError.message);
      res.status(500).json({ error: error.message || 'Failed to generate interview hint' });
    }
  }
});

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
  console.log(`✅ AI Service running on port ${PORT} — powered by Gemini 2.5 Flash`);
});

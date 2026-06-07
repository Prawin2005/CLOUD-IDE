const axios = require('axios');

// Using the Public Judge0 API for speed and reliability
const JUDGE0_URL = 'https://ce.judge0.com';

const LANGUAGE_MAP = {
  // These IDs on Judge0 Public often include standard libraries
  python: 71,     // Python 3.8.1
  javascript: 63, // Node.js 12.14.0
  c: 50,          // GCC 9.2.0
  cpp: 54,        // GCC 9.2.0
  java: 62        // OpenJDK 13
};

async function executeCode(language, code) {
  const languageId = LANGUAGE_MAP[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }

  try {
    // 1. Submit the code
    const response = await axios.post(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
      language_id: languageId,
      source_code: code,
      stdin: "", // You can add input support here later
    });

    const { stdout, stderr, compile_output, status, time, memory } = response.data;

    // Status 3 is "Accepted"
    if (status.id !== 3) {
      return {
        output: stderr || compile_output || status.description,
        exitCode: status.id,
        stats: { time, memory }
      };
    }

    return {
      output: stdout || '',
      exitCode: 0,
      stats: { time, memory }
    };
  } catch (error) {
    console.error('Judge0 API Error:', error.response?.data || error.message);
    throw new Error('Code execution failed. Please check your internet connection.');
  }
}

module.exports = { executeCode };

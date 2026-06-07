import { create } from 'zustand';

export const useAetherStore = create((set, get) => ({
  language: 'python',
  code: '# Welcome to Cloud IDE\nprint("Hello, World!")\n',
  userInput: '',
  executionOutput: '',
  isRunning: false,

  // ─── AI Code Review State ────────────────────────────────────────────────
  isReviewing: false,
  reviewResult: null,
  reviewError: null,
  reviewHistory: [],      // array of { id, timestamp, language, result }

  // ─── AI Chat State ────────────────────────────────────────────────────────
  chatMessages: [
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I am your AI coding assistant. Ask me questions about your code, libraries, or programming concepts!',
      timestamp: new Date().toISOString()
    }
  ],
  isChatting: false,
  chatError: null,

  setLanguage: (language) => {
    set({ language });
    let defaultCode = '';
    switch (language) {
      case 'python':     defaultCode = 'print("Hello, World!")'; break;
      case 'javascript': defaultCode = 'console.log("Hello, World!");'; break;
      case 'java':       defaultCode = 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}'; break;
      case 'typescript': defaultCode = 'console.log("Hello, World!");'; break;
      case 'csharp':     defaultCode = 'using System; class Program { static void Main() { Console.WriteLine("Hello, World!"); } }'; break;
      case 'cpp':        defaultCode = '#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}'; break;
      case 'c':          defaultCode = '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}'; break;
      case 'go':         defaultCode = 'package main\nimport "fmt"\nfunc main() {\n    fmt.Println("Hello, World!")\n}'; break;
      case 'rust':       defaultCode = 'fn main() {\n    println!("Hello, World!");\n}'; break;
      case 'swift':      defaultCode = 'print("Hello, World!")'; break;
      default: defaultCode = '// Start coding...';
    }
    set({ code: defaultCode });
  },

  setCode: (code) => set({ code }),
  setUserInput: (userInput) => set({ userInput }),
  setExecutionOutput: (output) => set({ executionOutput: output }),

  // ─── Run Code ────────────────────────────────────────────────────────────
  runCode: async () => {
    const { language, code, userInput } = get();
    set({ isRunning: true, executionOutput: 'Executing...' });
    try {
      const response = await fetch('http://localhost:5002/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code, userInput })
      });
      const data = await response.json();
      set({ executionOutput: data.output || 'No output produced.' });
    } catch (err) {
      console.error('[EXECUTION] Failed:', err);
      set({ executionOutput: `Error connecting to backend: ${err.message}` });
    } finally {
      set({ isRunning: false });
    }
  },

  // ─── AI Code Review ───────────────────────────────────────────────────────
  reviewCode: async () => {
    const { code, language } = get();
    if (!code || code.trim() === '') return;

    set({ isReviewing: true, reviewResult: null, reviewError: null });

    try {
      const response = await fetch('http://localhost:5003/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();

      // Prepend to history (keep last 10)
      const historyEntry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        language,
        codeSnippet: code.substring(0, 120) + (code.length > 120 ? '...' : ''),
        result,
      };

      set((state) => ({
        reviewResult: result,
        reviewError: null,
        reviewHistory: [historyEntry, ...state.reviewHistory].slice(0, 10),
      }));
    } catch (err) {
      console.error('[AI REVIEW] Failed:', err);
      set({ reviewError: `Review failed: ${err.message}` });
    } finally {
      set({ isReviewing: false });
    }
  },

  clearReview: () => set({ reviewResult: null, reviewError: null }),

  loadHistoryEntry: (id) => {
    const entry = get().reviewHistory.find((h) => h.id === id);
    if (entry) set({ reviewResult: entry.result });
  },

  // ─── AI Chat Actions ──────────────────────────────────────────────────────
  sendChatMessage: async (messageText) => {
    if (!messageText || messageText.trim() === '') return;

    const { chatMessages, code, language } = get();

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: messageText,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...chatMessages, userMsg];
    set({
      chatMessages: updatedMessages,
      isChatting: true,
      chatError: null
    });

    try {
      // Exclude welcome message and the current user message (since current message is passed as `messageText`)
      let historyToSend = updatedMessages
        .filter(msg => msg.id !== 'welcome')
        .slice(0, -1);

      // Keep last 14 messages (even number) so history is in pairs of user/model messages
      historyToSend = historyToSend.slice(-14);

      // Ensure the history starts with a user message
      while (historyToSend.length > 0 && historyToSend[0].role !== 'user') {
        historyToSend.shift();
      }

      const chatHistory = historyToSend.map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const response = await fetch('http://localhost:5003/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          history: chatHistory,
          code,
          language
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();

      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'model',
        text: data.reply || "I didn't receive a response from the AI.",
        timestamp: new Date().toISOString()
      };

      set((state) => ({
        chatMessages: [...state.chatMessages, botMsg]
      }));
    } catch (err) {
      console.error('[AI CHAT] Failed:', err);
      set({ chatError: `Failed to get response: ${err.message}` });
    } finally {
      set({ isChatting: false });
    }
  },

  clearChat: () => {
    set({
      chatMessages: [
        {
          id: 'welcome',
          role: 'model',
          text: 'Hello! I am your AI coding assistant. Ask me questions about your code, libraries, or programming concepts!',
          timestamp: new Date().toISOString()
        }
      ],
      chatError: null
    });
  },

  // ─── AI Plagiarism State & Actions ────────────────────────────────────────
  plagiarismResult: null,
  isScanningPlagiarism: false,
  plagiarismError: null,
  autoScanPlagiarism: true,

  setAutoScanPlagiarism: (val) => set({ autoScanPlagiarism: val }),
  
  scanPlagiarism: async (customCode = null) => {
    const { code, language } = get();
    const codeToScan = customCode !== null ? customCode : code;

    if (!codeToScan || codeToScan.trim() === '') {
      set({ plagiarismError: 'No code content available to scan.' });
      return;
    }

    set({ isScanningPlagiarism: true, plagiarismError: null, plagiarismResult: null });

    try {
      const response = await fetch('http://localhost:5003/plagiarism', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeToScan, language })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();
      set({ plagiarismResult: result });
    } catch (err) {
      console.error('[PLAGIARISM] Scan failed:', err);
      set({ plagiarismError: `Scan failed: ${err.message}` });
    } finally {
      set({ isScanningPlagiarism: false });
    }
  },

  // ─── AI Interview State & Actions ─────────────────────────────────────────
  interviewNotes: '',
  currentQuestionIndex: 0,
  hintText: '',
  isLoadingHint: false,

  setInterviewNotes: (notes) => set({ interviewNotes: notes }),
  setCurrentQuestionIndex: (index) => set({ currentQuestionIndex: index, hintText: '' }),

  requestInterviewHint: async (questionText) => {
    const { code, language } = get();
    if (!questionText) return;

    set({ isLoadingHint: true, hintText: '', chatError: null });

    try {
      const response = await fetch('http://localhost:5003/interview-hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questionText, currentCode: code, language })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      set({ hintText: data.hint });
    } catch (err) {
      console.error('[INTERVIEW] Failed to get hint:', err);
      set({ hintText: `Could not retrieve hint: ${err.message}` });
    } finally {
      set({ isLoadingHint: false });
    }
  },

  // ─── Preferences & Settings State ────────────────────────────────────────
  theme: localStorage.getItem('theme') || 'Dark',
  fontSize: parseInt(localStorage.getItem('fontSize') || '14', 10),
  wordWrap: localStorage.getItem('wordWrap') || 'on',
  minimap: localStorage.getItem('minimap') === 'true',
  lineNumbers: localStorage.getItem('lineNumbers') || 'on',
  autoSave: localStorage.getItem('autoSave') !== 'false',

  updateSetting: (key, val) => {
    set({ [key]: val });
    localStorage.setItem(key, val);
    
    if (key === 'theme') {
      if (val === 'Light') {
        document.body.classList.add('light-mode');
      } else {
        document.body.classList.remove('light-mode');
      }
    }
  },
}));

// Apply theme dynamically on initial script evaluation to prevent screen flicker
const initialTheme = localStorage.getItem('theme') || 'Dark';
if (initialTheme === 'Light') {
  document.body.classList.add('light-mode');
} else {
  document.body.classList.remove('light-mode');
}

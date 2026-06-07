<div align="center">

# ☁️ Cloud IDE

### A production-ready, browser-based Integrated Development Environment

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com)
[![Docker](https://img.shields.io/badge/Docker-Powered-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-2.5_Flash-4285F4?style=for-the-badge&logo=google)](https://aistudio.google.com)

*Write, run, collaborate, and ship code — all from your browser.*

</div>

---

## ✨ Features

### 🖥️ Code Editor
- **Monaco Editor** — the same engine powering VS Code
- **10 Programming Languages** — Python, JavaScript, TypeScript, Java, C#, C, C++, Go, Rust, Swift
- **Language Icons** — color-coded per-language branding
- **Syntax Highlighting** & intelligent autocomplete
- **Light & Dark Themes** — premium glassmorphism dark and soft blue light modes

### ⚡ Secure Code Execution
- **Docker-sandboxed execution** — every run is isolated in a fresh container
- **Standard Input (stdin)** support
- **Real-time output** with error highlighting
- Resource-limited containers for safety

### 🤖 AI-Powered Tools
- **AI Code Review** — structured analysis: score, grade, bugs, security, performance, best practices
- **AI Chat Assistant** — context-aware assistant that reads your active code
- **Plagiarism Checker** — detect copy-paste matches, template usage, and AI-generated code
- **Interview Hint Assistant** — get guiding hints without direct solutions
- **Retry & Fallback logic** — automatically falls back through `gemini-2.5-flash → gemini-1.5-flash → gemini-2.0-flash` on high demand

### 👥 Real-time Collaboration
- Live multi-user editing powered by **Yjs** + WebSockets
- Cursor tracking across connected clients

### 🏆 Contests
- Timed coding challenges with test case execution
- **Answer masking** — contest integrity preserved (expected outputs hidden from users)
- Custom input execution for testing your own cases
- Point-based scoring system

### 🔐 Authentication & Plans
- JWT-based auth with **bcrypt** password hashing
- **Tiered access control:**
  | Plan | Languages | AI Features | Contests |
  |------|-----------|-------------|----------|
  | Free | Python, JavaScript, C++ | ❌ | ✅ |
  | Pro | All 10 languages | ✅ Full AI suite | ✅ |
  | Enterprise | All 10 languages | ✅ Full AI suite | ✅ |
- Razorpay payment gateway integration
- Test accounts for demo purposes

---

## 🏗️ Architecture

```
ppppp/
├── docker-compose.yml          # Full stack Docker deployment
└── cloud-ide/
    ├── .env.example            # Environment variable template
    ├── package.json            # Root concurrently runner
    ├── frontend/               # React 18 SPA
    │   ├── src/
    │   │   ├── components/
    │   │   │   ├── Editor/     # Monaco, CodeArea, ExecutionPanel, LanguageIcons
    │   │   │   ├── AI/         # AICodeReview, AIChatbot
    │   │   │   └── Sidebar.jsx
    │   │   ├── pages/          # EditorPage, Dashboard, Contests, Interview, Settings…
    │   │   ├── hooks/          # useAccess.js (access control)
    │   │   └── store/          # Zustand global state (useAetherStore.js)
    └── backend/
        ├── auth-service/       # Port 5001 — JWT auth, user plans (MongoDB)
        ├── execution-engine/   # Port 5002 — Docker sandboxed code runner
        ├── ai-service/         # Port 5003 — Gemini AI endpoints
        ├── collaboration-service/ # Port 1234 — Yjs WebSocket server
        ├── contest-service/    # Port 5004 — Contest management (MongoDB)
        └── payment-service/    # Razorpay webhook + subscription handler
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** v18+
- **Docker Desktop** (must be running — required for the execution engine)
- **MongoDB** running locally on port `27017` (or update `MONGODB_URI` in `.env`)
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Clone the Repository
```bash
git clone https://github.com/Prawin2005/CLOUD-IDE.git
cd CLOUD-IDE
```

### 2. Configure Environment Variables

Copy the example files and fill in your secrets:

```bash
# Root cloud-ide environment
cp cloud-ide/.env.example cloud-ide/.env

# AI service environment
cp cloud-ide/backend/ai-service/.env.example cloud-ide/backend/ai-service/.env
```

Open `cloud-ide/.env` and fill in:
```env
MONGODB_URI=mongodb://localhost:27017/cloud-ide
JWT_SECRET=your-strong-random-secret
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_SECRET_KEY=your-razorpay-secret
```

Open `cloud-ide/backend/ai-service/.env` and fill in:
```env
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Install Dependencies
```bash
cd cloud-ide
npm install          # installs root + all backend services
cd frontend
npm install          # installs frontend dependencies
cd ..
```

### 4. Run Everything
```bash
# From the cloud-ide/ directory — starts all services concurrently
npm start
```

This launches:
| Service | Port | Description |
|---------|------|-------------|
| Frontend | `3000` | React app |
| Auth Service | `5001` | User auth & JWT |
| Execution Engine | `5002` | Docker code runner |
| AI Service | `5003` | Gemini AI APIs |
| Contest Service | `5004` | Contests & scoring |
| Collaboration | `1234` | Real-time sync |

Visit **http://localhost:3000** in your browser.

---

## 🐳 Docker Deployment (Full Stack)

To spin up the entire application with Docker:

```bash
# From the root ppppp/ directory
docker compose up --build
```

The frontend will be available at **http://localhost:3001**.

> **Note:** The execution engine mounts `/var/run/docker.sock` to spawn code execution containers — ensure Docker is running before starting.

---

## 🔑 Test Accounts

For demo access with full Pro features:

| Email | Password |
|-------|----------|
| `test@cloudide.com` | `test1234` |
| `test@cloudide.dev` | `test1234` |
| `admin@test.com` | `test1234` |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Tailwind CSS, Zustand, Monaco Editor |
| **Animations** | Framer Motion |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT + bcryptjs |
| **Code Execution** | Docker (via dockerode) |
| **Collaboration** | Yjs + y-websocket |
| **AI** | Google Gemini 2.5 Flash (w/ fallback) |
| **Payments** | Razorpay |
| **Deployment** | Docker Compose |

---

## 📡 API Endpoints

### Auth Service (`:5001`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register new user |
| `POST` | `/auth/login` | Login and get JWT |
| `GET` | `/auth/profile` | Get current user profile |

### Execution Engine (`:5002`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/execute` | Execute code with optional stdin |

### AI Service (`:5003`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/review` | Structured AI code review |
| `POST` | `/chat` | AI chat with code context |
| `POST` | `/plagiarism` | Plagiarism & AI detection scan |
| `POST` | `/interview-hint` | Interview hint assistant |
| `GET` | `/health` | Service health check |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## ⚠️ Important Security Notes

- **Never commit `.env` files** — they are gitignored by default
- Use `.env.example` as a template for contributors
- Rotate your API keys if you accidentally expose them
- The JWT secret should be a long, random string in production

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">
  Built with ❤️ for developers, by developers.
</div>

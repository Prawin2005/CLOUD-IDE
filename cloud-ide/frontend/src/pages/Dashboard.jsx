import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy, Code2, Zap, ShieldCheck, Video,
  Terminal, Star, Award, Bot, Sparkles, Play, MessageCircle,
  Shield, Cpu, GitBranch, Layers, TrendingUp,
  CheckCircle2, ChevronRight, BookOpen, Lock, Gauge, Bug,
  RefreshCw, AlertCircle
} from 'lucide-react';
import { useAetherStore } from '../store/useAetherStore';

/* ─── Animated Counter ──────────────────────────────────────────── */
function AnimatedNumber({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    const duration = 1200;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      setCount(Math.floor(current));
      if (current >= target) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count}{suffix}</span>;
}

/* ─── Feature Card ──────────────────────────────────────────────── */
function FeatureCard({ icon: Icon, title, description, badge, gradient, path, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group relative text-left glass-card p-5 overflow-hidden border border-themeBorder"
    >
      {/* Subtle glow on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${gradient} blur-2xl`} style={{ opacity: 0 }}
        onMouseEnter={e => e.currentTarget.style.opacity = '0.08'}
        onMouseLeave={e => e.currentTarget.style.opacity = '0'}
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className={`p-2.5 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
            <Icon size={18} className="text-white" />
          </div>
          {badge && (
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-themeAccentPurple/15 text-themeAccentPurple border border-themeAccentPurple/30 uppercase tracking-wider">
              {badge}
            </span>
          )}
        </div>
        <h3 className="font-bold text-sm text-themeText mb-1.5 group-hover:text-themeAccentBlue transition-colors">{title}</h3>
        <p className="text-xs text-themeTextSecondary leading-relaxed">{description}</p>
        <div className="flex items-center gap-1 mt-3 text-xs text-themeAccentBlue font-semibold opacity-0 group-hover:opacity-100 transition-all translate-x-0 group-hover:translate-x-1 duration-200">
          Open <ChevronRight size={12} />
        </div>
      </div>
    </button>
  );
}

/* ─── Main Dashboard ─────────────────────────────────────────────── */
const Dashboard = () => {
  const navigate = useNavigate();
  const { language, code } = useAetherStore();

  // State for interactive code playground
  const [playgroundLanguage, setPlaygroundLanguage] = useState('python');
  const [playgroundCode, setPlaygroundCode] = useState(
    `print("Hello from Cloud IDE container!")\n\n# Let's count some numbers\nfor i in range(1, 6):\n    print(f"Number: {i}")`
  );
  const [playgroundOutput, setPlaygroundOutput] = useState('No output produced. Run the code to execute.');
  const [playgroundActiveTab, setPlaygroundActiveTab] = useState('terminal'); // 'terminal' | 'ai'
  const [isRunningPlayground, setIsRunningPlayground] = useState(false);
  const [isAnalyzingPlayground, setIsAnalyzingPlayground] = useState(false);
  const [playgroundAiGrade, setPlaygroundAiGrade] = useState(null);

  // State for system architecture map
  const [selectedArchNode, setSelectedArchNode] = useState('frontend');

  const PLAYGROUND_TEMPLATES = {
    python: `print("Hello from Cloud IDE container!")

# Standard Fibonacci algorithm
def fib(n):
    return n if n <= 1 else fib(n-1) + fib(n-2)

print([fib(i) for i in range(7)])`,
    javascript: `console.log("Hello from Cloud IDE node.js!");

// Calculate average of an array
const calculateAverage = (numbers) => {
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum / numbers.length;
};

console.log("Average:", calculateAverage([10, 20, 30, 40, 50]));`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello from C++ sandbox!" << endl;
    int sum = 0;
    for (int i = 1; i <= 5; ++i) {
        sum += i;
    }
    cout << "Sum 1 to 5: " << sum << endl;
    return 0;
}`
  };

  const archNodeInfo = {
    frontend: {
      title: 'React Client App',
      port: '3001',
      tech: 'React 18, Zustand, TailwindCSS, Monaco Editor',
      desc: 'The single-page-app user interface. Features glassmorphic cards, responsive sidebar navigation, real-time proctoring focus logs, and direct workspace editor integrations.'
    },
    auth: {
      title: 'Auth & Gateway Service',
      port: '5001',
      tech: 'Express.js, JWT, Bcrypt, MongoDB Mongoose',
      desc: 'Secures and registers accounts, issues JSON Web Tokens (JWT), verifies active sessions, maps settings, and routes microservice requests.'
    },
    execution: {
      title: 'Docker Execution Sandbox',
      port: '5002',
      tech: 'Express.js, Dockerode SDK, Ubuntu Base Images',
      desc: 'A sandboxed engine that instantiates ephemeral isolated Docker containers to execute Python, Node, C++, or Java code safely under CPU/Memory limits.'
    },
    ai: {
      title: 'Gemini AI Assistant',
      port: '5003',
      tech: 'Express.js, Google Generative AI (@google/generative-ai)',
      desc: 'Leverages Gemini 2.5 Flash to automatically grade code structure (A+ to F), check security exploits, write optimization recommendations, and power AI Bot chat.'
    },
    contests: {
      title: 'Contest & Leaderboard Service',
      port: '5004',
      tech: 'Express.js, MongoDB Aggregations, string-similarity',
      desc: 'Maintains algorithmic problem data, scores accepted test runs, calculates plagiarism similarities, and ranks coders on a dynamic leaderboard.'
    }
  };

  const handleLanguageChange = (lang) => {
    setPlaygroundLanguage(lang);
    setPlaygroundCode(PLAYGROUND_TEMPLATES[lang] || '');
  };

  const handleRunPlayground = async () => {
    setPlaygroundActiveTab('terminal');
    setIsRunningPlayground(true);
    setPlaygroundOutput('Booting docker container...\n');
    try {
      const response = await fetch('http://localhost:5002/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: playgroundLanguage,
          code: playgroundCode,
          userInput: ''
        })
      });
      const data = await response.json();
      setPlaygroundOutput(data.output || 'No output produced.');
    } catch (err) {
      setPlaygroundOutput(`Error running container: ${err.message}\nEnsure the execution service (Port 5002) is running.`);
    } finally {
      setIsRunningPlayground(false);
    }
  };

  const handleAiPlayground = async () => {
    setPlaygroundActiveTab('ai');
    setIsAnalyzingPlayground(true);
    setPlaygroundAiGrade(null);
    try {
      const response = await fetch('http://localhost:5003/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: playgroundLanguage,
          code: playgroundCode
        })
      });
      if (!response.ok) {
        throw new Error('AI Service offline or busy.');
      }
      const data = await response.json();
      setPlaygroundAiGrade(data);
    } catch (err) {
      setPlaygroundAiGrade({
        error: true,
        summary: `Could not contact Gemini review endpoint: ${err.message}. Ensure backend AI service (Port 5003) is running.`
      });
    } finally {
      setIsAnalyzingPlayground(false);
    }
  };

  const user = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  }, []);

  const contestScore = useMemo(() => parseInt(localStorage.getItem('contest_score') || '0', 10), []);
  const solvedCount = useMemo(() => {
    try { return Object.keys(JSON.parse(localStorage.getItem('solved_problems') || '{}')).length; }
    catch { return 0; }
  }, []);

  const codeLines = useMemo(() => (code || '').split('\n').length, [code]);

  const features = [
    {
      icon: Code2,
      title: 'Monaco Code Editor',
      description: 'VS Code–powered editor with syntax highlighting, auto-complete, and multi-language support across 10 languages.',
      badge: 'Core',
      gradient: 'from-blue-600 to-cyan-500',
      path: '/editor',
    },
    {
      icon: Play,
      title: 'Sandboxed Execution',
      description: 'Run code securely inside isolated Docker containers with stdin support, timeout protection, and memory limits.',
      badge: 'Docker',
      gradient: 'from-emerald-600 to-teal-500',
      path: '/editor',
    },
    {
      icon: Bot,
      title: 'AI Code Review',
      description: 'Instant Gemini-powered analysis: bug detection, security audit, performance improvements, and quality grading.',
      badge: 'AI',
      gradient: 'from-violet-600 to-purple-500',
      path: '/editor',
    },
    {
      icon: MessageCircle,
      title: 'AI Chat Assistant',
      description: 'AI Bot understands your active code and answers questions, explains errors, and helps you debug in real time.',
      badge: 'AI',
      gradient: 'from-pink-600 to-rose-500',
      path: '/editor',
    },
    {
      icon: Trophy,
      title: 'Coding Contests',
      description: 'Challenge yourself with 10 curated problems — from basics to DP — with live test execution and a leaderboard.',
      gradient: 'from-yellow-500 to-orange-500',
      path: '/contests',
    },
    {
      icon: ShieldCheck,
      title: 'Plagiarism Detector',
      description: 'AI-powered forensics that scans for code similarity, matching templates, and AI-generated code probability.',
      gradient: 'from-emerald-600 to-green-500',
      path: '/plagiarism',
    },
    {
      icon: Video,
      title: 'Mock Interview Mode',
      description: 'Practice coding interviews with real problems, an AI hint system, and proctoring-style focus tracking.',
      badge: 'New',
      gradient: 'from-indigo-600 to-violet-500',
      path: '/interview',
    },
    {
      icon: Cpu,
      title: '10 Languages',
      description: 'Python, JavaScript, TypeScript, Java, C, C++, C#, Go, Rust, and Swift — all ready to run in the cloud.',
      gradient: 'from-slate-600 to-slate-400',
      path: '/editor',
    },
  ];

  const highlights = [
    { icon: Shield, label: 'Secure Docker Sandboxing', color: 'text-emerald-400' },
    { icon: Sparkles, label: 'Gemini 2.5 Flash AI', color: 'text-violet-400' },
    { icon: Layers, label: 'Zustand State Management', color: 'text-blue-400' },
    { icon: GitBranch, label: 'Multi-language Support', color: 'text-amber-400' },
    { icon: Lock, label: 'JWT Authentication', color: 'text-red-400' },
    { icon: Gauge, label: 'Real-time Execution', color: 'text-cyan-400' },
    { icon: Bug, label: 'AI Bug Detection', color: 'text-pink-400' },
    { icon: TrendingUp, label: 'Code Quality Scoring', color: 'text-green-400' },
  ];

  const getTimeGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-6 md:p-8 text-themeText h-full overflow-y-auto custom-scrollbar transition-colors">

      {/* ── Hero Section ─────────────────────────────── */}
      <div className="relative rounded-2xl overflow-hidden mb-8 border border-themeBorder shadow-premium">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-themeAccentBlue/15 via-themeAccentPurple/10 to-themeCard transition-colors" />
        <div className="absolute inset-0 bg-mesh opacity-40" />

        {/* Animated orbs */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-themeAccentBlue/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-themeAccentPurple/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative z-10 px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
                <Terminal size={18} className="text-white" />
              </div>
              <span className="text-xs font-semibold text-themeAccentBlue uppercase tracking-widest">Cloud IDE</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-themeText mb-2 leading-tight flex flex-wrap items-center gap-3">
              <span>{getTimeGreeting()}{user?.username ? `, ${user.username}` : ''}! 👋</span>
              {user?.isPro ? (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-themeAccentEmerald/10 text-themeAccentEmerald border border-themeAccentEmerald/25 shadow-sm flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 bg-themeAccentEmerald rounded-full animate-pulse" />
                  PRO WORKSPACE
                </span>
              ) : (
                <span 
                  onClick={() => navigate('/subscription')}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-themeAccentBlue/10 hover:bg-themeAccentBlue/25 text-themeAccentBlue border border-themeAccentBlue/25 shadow-sm cursor-pointer transition shrink-0 animate-pulse"
                >
                  FREE MEMBER (UPGRADE)
                </span>
              )}
            </h1>
            <p className="text-themeTextSecondary text-sm leading-relaxed max-w-md">
              Your AI-powered Cloud IDE is ready. Write, run, review, and improve code — all in one place.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={() => navigate('/editor')}
              className="flex items-center justify-center gap-2 px-6 py-3 btn-gradient text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95"
            >
              <Play size={15} /> Open Editor
            </button>
            <button
              onClick={() => navigate('/contests')}
              className="flex items-center justify-center gap-2 px-6 py-3 btn-glass text-themeText rounded-xl font-bold text-sm hover:scale-105 active:scale-95"
            >
              <Trophy size={15} className="text-yellow-500" /> Contests
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats Row ─────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            icon: Star, label: 'Contest Points',
            value: contestScore, suffix: '', color: 'text-yellow-400',
            bg: 'from-yellow-500/10 to-orange-500/5', border: 'border-yellow-500/20'
          },
          {
            icon: Award, label: 'Problems Solved',
            value: solvedCount, suffix: '/10', color: 'text-emerald-400',
            bg: 'from-emerald-500/10 to-teal-500/5', border: 'border-emerald-500/20'
          },
          {
            icon: Terminal, label: 'Active Language',
            value: null, display: (language || 'python').toUpperCase(), color: 'text-blue-400',
            bg: 'from-blue-500/10 to-cyan-500/5', border: 'border-blue-500/20'
          },
          {
            icon: BookOpen, label: 'Editor Lines',
            value: codeLines, suffix: ' ln', color: 'text-violet-400',
            bg: 'from-violet-500/10 to-purple-500/5', border: 'border-violet-500/20'
          },
        ].map(({ icon: Icon, label, value, suffix, display, color, bg, border }) => (
          <div key={label} className={`glass-card p-4 bg-gradient-to-br ${bg} border ${border}`}>
            <div className="flex items-center gap-2 mb-2">
              <Icon size={14} className={color} />
              <span className="text-[10px] font-semibold text-themeTextSecondary uppercase tracking-wider">{label}</span>
            </div>
            <div className={`text-2xl font-black ${color}`}>
              {display ?? <AnimatedNumber target={value} suffix={suffix} />}
            </div>
          </div>
        ))}
      </div>

      {/* ── Tech Highlights Marquee ───────────────────── */}
      <div className="mb-8 relative overflow-hidden rounded-xl border border-themeBorder bg-themeInput/30 py-3">
        <div className="flex gap-8 animate-marquee whitespace-nowrap" style={{ animation: 'marquee 25s linear infinite' }}>
          {[...highlights, ...highlights].map(({ icon: Icon, label, color }, i) => (
            <div key={i} className="flex items-center gap-2 shrink-0">
              <Icon size={13} className={color} />
              <span className="text-xs font-semibold text-themeTextSecondary">{label}</span>
              <span className="text-themeTextSecondary/30 ml-4">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Features Grid ─────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-themeText flex items-center gap-2">
              <Sparkles size={18} className="text-violet-400" />
              Everything You Need
            </h2>
            <p className="text-xs text-themeTextSecondary mt-0.5">A full-stack Cloud IDE, all in your browser</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} onClick={() => navigate(f.path)} />
          ))}
        </div>
      </div>

      {/* ── Sandbox Playground & System Topology ─────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        {/* Code Playground Card */}
        <div className="glass-card p-6 border border-themeBorder flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-lg font-bold text-themeText flex items-center gap-2">
                  <Play size={18} className="text-themeAccentEmerald animate-pulse" />
                  Interactive Sandbox
                </h2>
                <p className="text-xs text-themeTextSecondary mt-0.5">Test our secure Docker container execution engine</p>
              </div>

              {/* Language Selector */}
              <select
                value={playgroundLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-themeInput border border-themeInputBorder rounded-xl px-3 py-1.5 text-xs text-themeText outline-none focus:border-themeAccentBlue transition"
              >
                <option value="python">Python 3</option>
                <option value="javascript">JavaScript (Node)</option>
                <option value="cpp">C++ (GCC)</option>
              </select>
            </div>

            {/* Simulated Monaco Editor wrapper */}
            <div className="relative bg-themeInput rounded-xl border border-themeInputBorder overflow-hidden flex min-h-[200px] font-mono text-xs">
              <div className="w-8 select-none py-3 text-right pr-2 text-themeTextSecondary/40 bg-themeBase/40 border-r border-themeBorder font-mono select-none">
                {Array.from({ length: playgroundCode.split('\n').length }).map((_, i) => (
                  <div key={i} className="h-5 leading-5">{i + 1}</div>
                ))}
              </div>
              <textarea
                value={playgroundCode}
                onChange={(e) => setPlaygroundCode(e.target.value)}
                className="flex-1 bg-transparent p-3 outline-none resize-none font-mono text-themeText custom-scrollbar whitespace-pre overflow-x-auto overflow-y-auto leading-5"
                rows={8}
                spellCheck={false}
              />
            </div>

            {/* Run controls */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleRunPlayground}
                disabled={isRunningPlayground || isAnalyzingPlayground}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl transition shadow disabled:opacity-50 hover:scale-[1.01] active:scale-95"
              >
                {isRunningPlayground ? <RefreshCw className="animate-spin" size={12} /> : <Play size={12} />}
                Run in Docker
              </button>
              <button
                onClick={handleAiPlayground}
                disabled={isRunningPlayground || isAnalyzingPlayground}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white text-xs font-bold rounded-xl transition shadow disabled:opacity-50 hover:scale-[1.01] active:scale-95"
              >
                {isAnalyzingPlayground ? <RefreshCw className="animate-spin" size={12} /> : <Sparkles size={12} />}
                Get AI Review
              </button>
            </div>
          </div>

          {/* Playground Outputs Drawer */}
          <div className="mt-6 border-t border-themeBorder pt-4">
            {/* Tabs */}
            <div className="flex gap-3 mb-3">
              <button
                onClick={() => setPlaygroundActiveTab('terminal')}
                className={`text-xs font-semibold pb-1.5 border-b-2 transition ${playgroundActiveTab === 'terminal' ? 'text-themeAccentEmerald border-themeAccentEmerald' : 'text-themeTextSecondary border-transparent hover:text-themeText'}`}
              >
                Output Terminal
              </button>
              <button
                onClick={() => setPlaygroundActiveTab('ai')}
                className={`text-xs font-semibold pb-1.5 border-b-2 transition ${playgroundActiveTab === 'ai' ? 'text-themeAccentPurple border-themeAccentPurple' : 'text-themeTextSecondary border-transparent hover:text-themeText'}`}
              >
                AI Bot Review
              </button>
            </div>

            {/* Tab content panels */}
            {playgroundActiveTab === 'terminal' ? (
              <pre className="bg-themeInput rounded-xl p-4 text-xs font-mono text-themeText border border-themeInputBorder max-h-[140px] overflow-y-auto custom-scrollbar whitespace-pre-wrap leading-relaxed">
                {playgroundOutput}
              </pre>
            ) : (
              <div className="bg-themeInput rounded-xl p-4 border border-themeInputBorder min-h-[140px] max-h-[140px] overflow-y-auto custom-scrollbar flex flex-col justify-between">
                {isAnalyzingPlayground ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-themeTextSecondary text-xs gap-2">
                    <RefreshCw className="animate-spin text-themeAccentPurple" size={16} />
                    <span>Analyzing code with Gemini...</span>
                  </div>
                ) : playgroundAiGrade ? (
                  playgroundAiGrade.error ? (
                    <div className="text-xs text-rose-400 leading-relaxed">
                      {playgroundAiGrade.summary}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-themeTextSecondary font-bold uppercase tracking-wider">Review Summary</span>
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded bg-themeAccentPurple/20 text-themeAccentPurple border border-themeAccentPurple/30">
                          GRADE: {playgroundAiGrade.grade || 'N/A'} ({playgroundAiGrade.score || 0}/100)
                        </span>
                      </div>
                      <p className="text-xs text-themeText leading-relaxed line-clamp-3 font-sans">
                        {playgroundAiGrade.summary}
                      </p>
                      {playgroundAiGrade.issues && playgroundAiGrade.issues.length > 0 && (
                        <div className="text-[10px] text-yellow-500 flex items-center gap-1.5">
                          <AlertCircle size={10} />
                          <span>Flagged {playgroundAiGrade.issues.length} review issue(s). Open full Editor page for details.</span>
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-themeTextSecondary/60 text-xs italic">
                    Click "Get AI Review" to view code grading report.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* System Topology Map */}
        <div className="glass-card p-6 border border-themeBorder flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-themeText flex items-center gap-2 mb-1">
              <Cpu size={18} className="text-themeAccentBlue" />
              Ecosystem Architecture
            </h2>
            <p className="text-xs text-themeTextSecondary mb-5">Click any node to see how our microservices connect</p>

            {/* Topology Interactive Graphic */}
            <div className="flex flex-col items-center gap-4 py-4 relative bg-themeInput/40 rounded-xl border border-themeInputBorder">
              {/* React Client Node */}
              <button
                onClick={() => setSelectedArchNode('frontend')}
                className={`py-2 px-4 rounded-xl border transition-all text-center flex items-center gap-2 ${selectedArchNode === 'frontend' ? 'bg-themeAccentBlue/10 border-themeAccentBlue text-themeAccentBlue shadow-[0_0_12px_rgba(59,130,246,0.15)] scale-105' : 'bg-themeCard border-themeBorder text-themeTextSecondary hover:border-themeAccentBlue/40'}`}
              >
                <Code2 size={12} />
                <span className="text-[11px] font-bold">React Frontend</span>
                <span className="text-[8px] opacity-75 font-mono">Port 3001</span>
              </button>

              {/* Pulsing Connector */}
              <div className="h-4 w-px bg-gradient-to-b from-themeAccentBlue to-themeAccentPurple relative flex items-center justify-center">
                <span className="absolute w-1.5 h-1.5 rounded-full bg-themeAccentBlue/70 animate-ping" />
              </div>

              {/* Gateway Node */}
              <button
                onClick={() => setSelectedArchNode('auth')}
                className={`py-2 px-4 rounded-xl border transition-all text-center flex items-center gap-2 ${selectedArchNode === 'auth' ? 'bg-themeAccentPurple/10 border-themeAccentPurple text-themeAccentPurple shadow-[0_0_12px_rgba(139,92,246,0.15)] scale-105' : 'bg-themeCard border-themeBorder text-themeTextSecondary hover:border-themeAccentPurple/40'}`}
              >
                <Lock size={12} />
                <span className="text-[11px] font-bold">Auth & Gateway</span>
                <span className="text-[8px] opacity-75 font-mono">Port 5001</span>
              </button>

              {/* Downward distributed SVG path arrow */}
              <div className="w-full max-w-[280px] h-6 relative select-none">
                <svg className="w-full h-full" viewBox="0 0 280 24" fill="none">
                  {/* Left Path */}
                  <path d="M140,0 L140,10 L30,10 L30,24" stroke="var(--accent-purple)" strokeWidth="1.2" strokeDasharray="3" className="opacity-40" />
                  {/* Center Path */}
                  <path d="M140,0 L140,24" stroke="var(--accent-purple)" strokeWidth="1.2" strokeDasharray="3" className="opacity-40" />
                  {/* Right Path */}
                  <path d="M140,0 L140,10 L250,10 L250,24" stroke="var(--accent-purple)" strokeWidth="1.2" strokeDasharray="3" className="opacity-40" />
                </svg>
              </div>

              {/* Microservices Row */}
              <div className="grid grid-cols-3 gap-2 w-full px-4">
                {/* Docker Execution Node */}
                <button
                  onClick={() => setSelectedArchNode('execution')}
                  className={`py-2 px-1.5 rounded-lg border transition-all text-center flex flex-col items-center justify-center gap-1 ${selectedArchNode === 'execution' ? 'bg-themeAccentEmerald/10 border-themeAccentEmerald text-themeAccentEmerald shadow-[0_0_12px_rgba(16,185,129,0.15)] scale-105' : 'bg-themeCard border-themeBorder text-themeTextSecondary hover:border-themeAccentEmerald/40'}`}
                >
                  <Play size={11} />
                  <span className="text-[9px] font-bold leading-tight">Docker Run</span>
                  <span className="text-[7px] font-mono opacity-60">Port 5002</span>
                </button>

                {/* Gemini AI Node */}
                <button
                  onClick={() => setSelectedArchNode('ai')}
                  className={`py-2 px-1.5 rounded-lg border transition-all text-center flex flex-col items-center justify-center gap-1 ${selectedArchNode === 'ai' ? 'bg-themeAccentPurple/10 border-themeAccentPurple text-themeAccentPurple shadow-[0_0_12px_rgba(139,92,246,0.15)] scale-105' : 'bg-themeCard border-themeBorder text-themeTextSecondary hover:border-themeAccentPurple/40'}`}
                >
                  <Bot size={11} />
                  <span className="text-[9px] font-bold leading-tight">Gemini Review</span>
                  <span className="text-[7px] font-mono opacity-60">Port 5003</span>
                </button>

                {/* Contests Node */}
                <button
                  onClick={() => setSelectedArchNode('contests')}
                  className={`py-2 px-1.5 rounded-lg border transition-all text-center flex flex-col items-center justify-center gap-1 ${selectedArchNode === 'contests' ? 'bg-amber-500/10 border-amber-500 text-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.15)] scale-105' : 'bg-themeCard border-themeBorder text-themeTextSecondary hover:border-amber-500/40'}`}
                >
                  <Trophy size={11} />
                  <span className="text-[9px] font-bold leading-tight">Contests DB</span>
                  <span className="text-[7px] font-mono opacity-60">Port 5004</span>
                </button>
              </div>
            </div>
          </div>

          {/* Node detail display card */}
          <div className="mt-5 p-4 rounded-xl border border-themeBorder bg-themeInput min-h-[90px]">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-themeText">
                {archNodeInfo[selectedArchNode].title}
              </span>
              <span className="text-[9px] font-semibold text-themeTextSecondary bg-themeCard border border-themeBorder px-2 py-0.5 rounded">
                Tech: {archNodeInfo[selectedArchNode].tech}
              </span>
            </div>
            <p className="text-[11px] text-themeTextSecondary leading-relaxed font-sans">
              {archNodeInfo[selectedArchNode].desc}
            </p>
          </div>
        </div>
      </div>

      {/* ── Quick Start + AI Promo ────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">

        {/* Quick Start */}
        <div className="glass-card p-6">
          <h3 className="font-bold text-themeText mb-4 flex items-center gap-2">
            <Zap size={16} className="text-themeAccentBlue" /> Quick Start
          </h3>
          <div className="space-y-3">
            {[
              { step: '1', label: 'Pick a language', sub: 'Python, JS, Java, C++, Go and more', path: '/editor', color: 'bg-blue-500' },
              { step: '2', label: 'Write & run your code', sub: 'Instant execution in Docker containers', path: '/editor', color: 'bg-emerald-500' },
              { step: '3', label: 'Get an AI Code Review', sub: 'Score, grade, bugs, security & optimizations', path: '/editor', color: 'bg-violet-500' },
              { step: '4', label: 'Try a Coding Contest', sub: 'Earn points and climb the leaderboard', path: '/contests', color: 'bg-yellow-500' },
            ].map(({ step, label, sub, path, color }) => (
              <button
                key={step}
                onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-themeAccentBlue/5 transition-all group text-left"
              >
                <div className={`w-7 h-7 rounded-lg ${color} flex items-center justify-center text-xs font-black text-white shrink-0`}>
                  {step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-themeText transition-colors">{label}</div>
                  <div className="text-[11px] text-themeTextSecondary">{sub}</div>
                </div>
                <ChevronRight size={14} className="text-themeTextSecondary group-hover:text-themeAccentBlue transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* AI Features Promo */}
        <div className="relative rounded-2xl overflow-hidden border border-violet-500/25 p-6 bg-gradient-to-br from-violet-900/30 to-blue-900/20">
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-violet-500/15 rounded-full blur-2xl" />
          <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-blue-500/15 rounded-full blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600">
                <Bot size={16} className="text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-themeText">Gemini 2.5 Flash AI</div>
                <div className="text-[10px] text-violet-400">Powered by Google DeepMind</div>
              </div>
            </div>

            <div className="space-y-2.5 mb-5">
              {[
                { icon: Bug, label: 'Bug Detection', desc: 'Catch issues before they reach production' },
                { icon: Lock, label: 'Security Audit', desc: 'Scan for vulnerabilities & OWASP risks' },
                { icon: Gauge, label: 'Performance Tips', desc: 'Algorithmic complexity improvements' },
                { icon: CheckCircle2, label: 'Best Practices', desc: 'Grade your code quality A+ to F' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-2.5">
                  <Icon size={13} className="text-violet-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-themeText">{label}</span>
                    <span className="text-[11px] text-themeTextSecondary ml-1.5">{desc}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('/editor')}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-violet-900/30"
            >
              <Sparkles size={14} /> Try AI Review
            </button>
          </div>
        </div>
      </div>

      {/* ── Bottom: Language Badges ───────────────────── */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-themeText mb-4 flex items-center gap-2 text-sm">
          <Cpu size={15} className="text-themeAccentBlue" /> Supported Languages
        </h3>
        <div className="flex flex-wrap gap-2.5">
          {[
            { name: 'Python', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
            { name: 'JavaScript', color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' },
            { name: 'TypeScript', color: 'text-blue-500 bg-blue-600/10 border-blue-600/20' },
            { name: 'Java', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
            { name: 'C', color: 'text-themeTextSecondary bg-themeInput border-themeBorder' },
            { name: 'C++', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
            { name: 'C#', color: 'text-green-500 bg-green-500/10 border-green-500/20' },
            { name: 'Go', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
            { name: 'Rust', color: 'text-orange-500 bg-orange-600/10 border-orange-600/20' },
            { name: 'Swift', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
          ].map(({ name, color }) => (
            <button
              key={name}
              onClick={() => navigate('/editor')}
              className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-all hover:scale-105 ${color} ${(language || 'python').toLowerCase() === name.toLowerCase() ? 'ring-2 ring-offset-1 ring-offset-transparent ring-current' : ''}`}
            >
              {name}
              {(language || 'python').toLowerCase() === name.toLowerCase() && (
                <span className="ml-1.5 text-[9px] opacity-70">● active</span>
              )}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-themeTextSecondary mt-3">Click any language to open the editor and start coding.</p>
      </div>

      {/* Spacer */}
      <div className="h-6" />

      {/* Marquee keyframes injected inline */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;

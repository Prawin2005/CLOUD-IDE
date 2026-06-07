import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAetherStore } from '../store/useAetherStore';
import {
  Trophy, Code2, Star, CheckCircle2, XCircle, Clock, Zap,
  Play, ChevronRight, Award, Flame, Target, RotateCcw,
  X, BookOpen, AlertCircle, Search, Terminal
} from 'lucide-react';

// ─── Problem Bank ──────────────────────────────────────────────────────────────
const PROBLEMS = [
  {
    id: 'p1',
    title: 'Hello World',
    difficulty: 'Easy',
    points: 10,
    category: 'Basics',
    timeLimit: '1s',
    description: 'Write a program that prints "Hello, World!" to the console.',
    examples: [
      { input: '', output: 'Hello, World!' }
    ],
    constraints: ['Output must be exactly: Hello, World!'],
    starterCode: {
      python: 'print("Hello, World!")',
      javascript: 'console.log("Hello, World!");',
      java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}',
      cpp: '#include<iostream>\nusing namespace std;\nint main(){\n    cout<<"Hello, World!"<<endl;\n    return 0;\n}',
    },
    testCases: [
      { input: '', expectedOutput: 'Hello, World!' }
    ]
  },
  {
    id: 'p2',
    title: 'Sum of Two Numbers',
    difficulty: 'Easy',
    points: 20,
    category: 'Math',
    timeLimit: '1s',
    description: 'Given two integers A and B on the first line, print their sum.',
    examples: [
      { input: '3 5', output: '8' },
      { input: '10 -2', output: '8' }
    ],
    constraints: ['-10⁹ ≤ A, B ≤ 10⁹'],
    starterCode: {
      python: 'a, b = map(int, input().split())\nprint(a + b)',
      javascript: 'const [a, b] = require("fs").readFileSync("/dev/stdin","utf8").trim().split(" ").map(Number);\nconsole.log(a + b);',
    },
    testCases: [
      { input: '3 5', expectedOutput: '8' },
      { input: '10 -2', expectedOutput: '8' },
      { input: '0 0', expectedOutput: '0' },
    ]
  },
  {
    id: 'p3',
    title: 'Fibonacci Sequence',
    difficulty: 'Easy',
    points: 30,
    category: 'Math',
    timeLimit: '1s',
    description: 'Given an integer N, print the first N numbers in the Fibonacci sequence (0-indexed), separated by spaces.',
    examples: [
      { input: '7', output: '0 1 1 2 3 5 8' }
    ],
    constraints: ['1 ≤ N ≤ 30'],
    starterCode: {
      python: 'n = int(input())\na, b = 0, 1\nresult = []\nfor _ in range(n):\n    result.append(str(a))\n    a, b = b, a+b\nprint(" ".join(result))',
    },
    testCases: [
      { input: '7', expectedOutput: '0 1 1 2 3 5 8' },
      { input: '1', expectedOutput: '0' },
      { input: '5', expectedOutput: '0 1 1 2 3' },
    ]
  },
  {
    id: 'p4',
    title: 'Palindrome Check',
    difficulty: 'Easy',
    points: 40,
    category: 'Strings',
    timeLimit: '1s',
    description: 'Given a string S, print "YES" if it is a palindrome, otherwise print "NO". Ignore case.',
    examples: [
      { input: 'racecar', output: 'YES' },
      { input: 'hello', output: 'NO' }
    ],
    constraints: ['1 ≤ |S| ≤ 1000', 'S contains only alphanumeric characters'],
    starterCode: {
      python: 's = input().lower()\nprint("YES" if s == s[::-1] else "NO")',
    },
    testCases: [
      { input: 'racecar', expectedOutput: 'YES' },
      { input: 'hello', expectedOutput: 'NO' },
      { input: 'Madam', expectedOutput: 'YES' },
    ]
  },
  {
    id: 'p5',
    title: 'Reverse a String',
    difficulty: 'Easy',
    points: 30,
    category: 'Strings',
    timeLimit: '1s',
    description: 'Given a string S, print it reversed.',
    examples: [
      { input: 'CloudIDE', output: 'EDIduolC' }
    ],
    constraints: ['1 ≤ |S| ≤ 10000'],
    starterCode: {
      python: 's = input()\nprint(s[::-1])',
    },
    testCases: [
      { input: 'CloudIDE', expectedOutput: 'EDIduolC' },
      { input: 'hello', expectedOutput: 'olleh' },
      { input: 'a', expectedOutput: 'a' },
    ]
  },
  {
    id: 'p6',
    title: 'Count Vowels',
    difficulty: 'Medium',
    points: 60,
    category: 'Strings',
    timeLimit: '1s',
    description: 'Given a string S, count the number of vowels (a, e, i, o, u — case-insensitive) in it.',
    examples: [
      { input: 'Hello World', output: '3' }
    ],
    constraints: ['1 ≤ |S| ≤ 100000'],
    starterCode: {
      python: 's = input().lower()\nprint(sum(1 for c in s if c in "aeiou"))',
    },
    testCases: [
      { input: 'Hello World', expectedOutput: '3' },
      { input: 'aeiou', expectedOutput: '5' },
      { input: 'rhythm', expectedOutput: '0' },
    ]
  },
  {
    id: 'p7',
    title: 'Find Maximum in Array',
    difficulty: 'Medium',
    points: 70,
    category: 'Arrays',
    timeLimit: '2s',
    description: 'Given N integers on the second line (first line is N), print the maximum value.',
    examples: [
      { input: '5\n3 1 4 1 5', output: '5' }
    ],
    constraints: ['1 ≤ N ≤ 100000', '-10⁹ ≤ Aᵢ ≤ 10⁹'],
    starterCode: {
      python: 'n = int(input())\narr = list(map(int, input().split()))\nprint(max(arr))',
    },
    testCases: [
      { input: '5\n3 1 4 1 5', expectedOutput: '5' },
      { input: '3\n-1 -5 -2', expectedOutput: '-1' },
      { input: '1\n42', expectedOutput: '42' },
    ]
  },
  {
    id: 'p8',
    title: 'Two Sum',
    difficulty: 'Medium',
    points: 80,
    category: 'Arrays',
    timeLimit: '2s',
    description: 'Given N numbers and a target T, find indices (1-indexed) of the two numbers that add up to T. Print them separated by a space. Guaranteed to have exactly one solution.',
    examples: [
      { input: '4 9\n2 7 11 15', output: '1 2' }
    ],
    constraints: ['2 ≤ N ≤ 10000', '-10⁹ ≤ Aᵢ ≤ 10⁹'],
    starterCode: {
      python: 'n, t = map(int, input().split())\narr = list(map(int, input().split()))\nseen = {}\nfor i, v in enumerate(arr):\n    if t - v in seen:\n        print(seen[t-v]+1, i+1)\n        break\n    seen[v] = i',
    },
    testCases: [
      { input: '4 9\n2 7 11 15', expectedOutput: '1 2' },
      { input: '3 6\n3 2 4', expectedOutput: '2 3' },
      { input: '2 6\n3 3', expectedOutput: '1 2' },
    ]
  },
  {
    id: 'p9',
    title: 'Binary Search',
    difficulty: 'Hard',
    points: 120,
    category: 'Algorithms',
    timeLimit: '2s',
    description: 'Given a sorted array of N distinct integers and a target T, print the 1-indexed position of T if found, or -1 if not found.',
    examples: [
      { input: '6 7\n1 3 5 7 9 11', output: '4' },
      { input: '5 6\n1 2 3 4 5', output: '-1' }
    ],
    constraints: ['1 ≤ N ≤ 10⁶', 'Array is sorted in ascending order'],
    starterCode: {
      python: 'n, t = map(int, input().split())\narr = list(map(int, input().split()))\nlo, hi = 0, n-1\nres = -1\nwhile lo <= hi:\n    mid = (lo+hi)//2\n    if arr[mid] == t:\n        res = mid+1\n        break\n    elif arr[mid] < t:\n        lo = mid+1\n    else:\n        hi = mid-1\nprint(res)',
    },
    testCases: [
      { input: '6 7\n1 3 5 7 9 11', expectedOutput: '4' },
      { input: '5 6\n1 2 3 4 5', expectedOutput: '-1' },
      { input: '1 42\n42', expectedOutput: '1' },
    ]
  },
  {
    id: 'p10',
    title: 'Longest Common Subsequence',
    difficulty: 'Hard',
    points: 150,
    category: 'Dynamic Programming',
    timeLimit: '3s',
    description: 'Given two strings A and B (one per line), print the length of their Longest Common Subsequence.',
    examples: [
      { input: 'ABCBDAB\nBDCABA', output: '4' }
    ],
    constraints: ['1 ≤ |A|, |B| ≤ 1000'],
    starterCode: {
      python: 'a = input()\nb = input()\nm, n = len(a), len(b)\ndp = [[0]*(n+1) for _ in range(m+1)]\nfor i in range(1,m+1):\n    for j in range(1,n+1):\n        if a[i-1]==b[j-1]:\n            dp[i][j]=dp[i-1][j-1]+1\n        else:\n            dp[i][j]=max(dp[i-1][j],dp[i][j-1])\nprint(dp[m][n])',
    },
    testCases: [
      { input: 'ABCBDAB\nBDCABA', expectedOutput: '4' },
      { input: 'AGGTAB\nGXTXAYB', expectedOutput: '4' },
      { input: 'ABC\nABC', expectedOutput: '3' },
    ]
  },
];

const DIFF_CONFIG = {
  Easy:   { color: 'text-emerald-400', bg: 'bg-emerald-950/60 border-emerald-800/40', dot: 'bg-emerald-400' },
  Medium: { color: 'text-amber-400',   bg: 'bg-amber-950/60 border-amber-800/40',     dot: 'bg-amber-400'   },
  Hard:   { color: 'text-red-400',     bg: 'bg-red-950/60 border-red-800/40',         dot: 'bg-red-400'     },
};

const MOCK_LEADERBOARD = [
  { name: 'AlphaCodr',   score: 580, solved: 8, avatar: 'AC' },
  { name: 'ByteWizard',  score: 460, solved: 6, avatar: 'BW' },
  { name: 'NullPointer', score: 390, solved: 5, avatar: 'NP' },
  { name: 'RecursiveRaj',score: 280, solved: 4, avatar: 'RR' },
  { name: 'SortedSam',   score: 210, solved: 3, avatar: 'SS' },
];

// ─── Main Component ───────────────────────────────────────────────────────────
const Contests = () => {
  const navigate = useNavigate();
  const { setCode, setLanguage, language } = useAetherStore();

  const [selectedProblem, setSelectedProblem] = useState(null);
  const [localCode, setLocalCode] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [solvedProblems, setSolvedProblems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('solved_problems') || '{}'); }
    catch { return {}; }
  });
  const [totalScore, setTotalScore] = useState(() => {
    return parseInt(localStorage.getItem('contest_score') || '0', 10);
  });
  const [activeTab, setActiveTab] = useState('description');
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [celebrateId, setCelebrateId] = useState(null);
  
  // Custom execution states
  const [customInput, setCustomInput] = useState('');
  const [customInputResult, setCustomInputResult] = useState(null);
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  const textareaRef = useRef(null);

  const solvedCount = Object.keys(solvedProblems).length;

  // Open a problem in the modal
  const openProblem = (problem) => {
    setSelectedProblem(problem);
    setTestResults(null);
    setSubmitResult(null);
    setCustomInputResult(null);
    setCustomInput('');
    setActiveTab('description');
    const starter = problem.starterCode?.[language] || problem.starterCode?.python || '';
    setLocalCode(starter);
  };

  const closeProblem = () => {
    setSelectedProblem(null);
    setTestResults(null);
    setSubmitResult(null);
    setCustomInputResult(null);
    setCustomInput('');
  };

  // Load into editor button
  const loadIntoEditor = () => {
    setCode(localCode);
    setLanguage(language || 'python');
    closeProblem();
    navigate('/editor');
  };

  // Run code against custom input
  const runCustomInput = async () => {
    if (!selectedProblem || !localCode.trim()) return;
    setIsCustomRunning(true);
    setCustomInputResult(null);
    setTestResults(null);
    setSubmitResult(null);
    setActiveTab('results');

    try {
      const res = await fetch('http://localhost:5002/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: language || 'python', code: localCode, userInput: customInput }),
      });
      const data = await res.json();
      setCustomInputResult({
        input: customInput,
        output: data.output || 'No output produced.',
        error: data.error || null
      });
    } catch (err) {
      setCustomInputResult({
        input: customInput,
        output: `Connection error: ${err.message}`,
        error: err.message
      });
    } finally {
      setIsCustomRunning(false);
    }
  };

  // Run against visible test cases
  const runTests = async () => {
    if (!selectedProblem || !localCode.trim()) return;
    setIsRunning(true);
    setTestResults(null);
    setSubmitResult(null);
    setCustomInputResult(null);

    const results = [];
    for (const tc of selectedProblem.testCases.slice(0, 2)) {
      try {
        const res = await fetch('http://localhost:5002/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: language || 'python', code: localCode, userInput: tc.input }),
        });
        const data = await res.json();
        const actual = (data.output || '').trim();
        const expected = tc.expectedOutput.trim();
        results.push({ input: tc.input, expected, actual, passed: actual === expected });
      } catch {
        results.push({ input: tc.input, expected: tc.expectedOutput, actual: 'Connection error', passed: false });
      }
    }

    setTestResults(results);
    setIsRunning(false);
    setActiveTab('results');
  };

  // Submit — runs ALL test cases
  const submitSolution = async () => {
    if (!selectedProblem || !localCode.trim()) return;
    setSubmitting(true);
    setSubmitResult(null);
    setCustomInputResult(null);

    const results = [];
    for (const tc of selectedProblem.testCases) {
      try {
        const res = await fetch('http://localhost:5002/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: language || 'python', code: localCode, userInput: tc.input }),
        });
        const data = await res.json();
        const actual = (data.output || '').trim();
        const expected = tc.expectedOutput.trim();
        results.push({ input: tc.input, expected, actual, passed: actual === expected });
      } catch {
        results.push({ input: tc.input, expected: tc.expectedOutput, actual: 'Error', passed: false });
      }
    }

    const allPassed = results.every(r => r.passed);

    if (allPassed && !solvedProblems[selectedProblem.id]) {
      const newSolved = { ...solvedProblems, [selectedProblem.id]: true };
      const newScore = totalScore + selectedProblem.points;
      setSolvedProblems(newSolved);
      setTotalScore(newScore);
      localStorage.setItem('solved_problems', JSON.stringify(newSolved));
      localStorage.setItem('contest_score', String(newScore));
      setCelebrateId(selectedProblem.id);
      setTimeout(() => setCelebrateId(null), 3000);
    }

    setSubmitResult({ passed: allPassed, results, alreadySolved: solvedProblems[selectedProblem.id] });
    setActiveTab('results');
    setSubmitting(false);
  };

  // Filtered problem list
  const filtered = PROBLEMS.filter(p => {
    const matchDiff = activeFilter === 'All' || p.difficulty === activeFilter || p.category === activeFilter;
    const matchSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDiff && matchSearch;
  });

  // Add leaderboard entry for current user
  const myEntry = { name: 'You', score: totalScore, solved: solvedCount, avatar: 'ME', isMe: true };
  const combinedBoard = [...MOCK_LEADERBOARD, myEntry]
    .sort((a, b) => b.score - a.score)
    .map((e, i) => ({ ...e, rank: i + 1 }));

  return (
    <div className="p-6 text-themeText h-full overflow-y-auto custom-scrollbar transition-colors">

      {/* ── Header Stats Bar ─────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Trophy className="text-yellow-500 animate-float" size={32} style={{ animationDuration: '8s' }} />
            Coding Contests
          </h1>
          <p className="text-themeTextSecondary text-sm mt-1">
            Solve problems, earn points, climb the leaderboard.
          </p>
        </div>

        {/* Score cards */}
        <div className="flex gap-3 shrink-0">
          <div className="glass-card px-5 py-3 flex items-center gap-3">
            <Flame className="text-orange-500" size={20} />
            <div>
              <div className="text-xs text-themeTextSecondary">Your Points</div>
              <div className="text-xl font-bold text-orange-500">{totalScore}</div>
            </div>
          </div>
          <div className="glass-card px-5 py-3 flex items-center gap-3">
            <CheckCircle2 className="text-themeAccentEmerald" size={20} />
            <div>
              <div className="text-xs text-themeTextSecondary">Solved</div>
              <div className="text-xl font-bold text-themeAccentEmerald">{solvedCount}/{PROBLEMS.length}</div>
            </div>
          </div>
          <div className="glass-card px-5 py-3 flex items-center gap-3">
            <Target className="text-themeAccentBlue" size={20} />
            <div>
              <div className="text-xs text-themeTextSecondary">Rank</div>
              <div className="text-xl font-bold text-themeAccentBlue">
                #{combinedBoard.find(e => e.isMe)?.rank ?? '–'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Grid ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

        {/* Left: Problem List */}
        <div className="xl:col-span-2 space-y-5">

          {/* Search + Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-themeTextSecondary" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search problems..."
                className="w-full pl-9 pr-4 py-2.5 bg-themeInput border border-themeInputBorder rounded-xl text-sm text-themeText focus:outline-none focus:border-themeAccentBlue placeholder:text-themeTextSecondary/40 transition-colors"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {['All', 'Easy', 'Medium', 'Hard'].map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    activeFilter === f
                      ? 'bg-themeAccentBlue border-themeAccentBlue text-white shadow-md'
                      : 'bg-themeInput border-themeBorder text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/10'
                  }`}
                >{f}</button>
              ))}
            </div>
          </div>

          {/* Problem Cards */}
          <div className="space-y-3">
            {filtered.map((problem, idx) => {
              const diff = DIFF_CONFIG[problem.difficulty];
              const solved = solvedProblems[problem.id];
              const isCelebrating = celebrateId === problem.id;

              return (
                <div
                  key={problem.id}
                  onClick={() => openProblem(problem)}
                  className={`group relative glass-card p-5 cursor-pointer hover:border-themeAccentBlue/40 hover:shadow-premium transition-all duration-200 overflow-hidden ${
                    solved ? 'border-themeAccentEmerald/25 bg-themeAccentEmerald/5' : ''
                  } ${isCelebrating ? 'border-yellow-500/50 shadow-[0_0_30px_rgba(251,191,36,0.15)]' : ''}`}
                >
                  {/* Solved shimmer */}
                  {solved && (
                    <div className="absolute top-0 right-0 w-20 h-20 bg-themeAccentEmerald/5 rounded-full -translate-y-10 translate-x-10" />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    {/* Left info */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Problem number badge */}
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        solved
                          ? 'bg-themeAccentEmerald/15 text-themeAccentEmerald border border-themeAccentEmerald/20'
                          : 'bg-themeAccentBlue/10 text-themeAccentBlue border border-themeAccentBlue/10'
                      }`}>
                        {solved ? <CheckCircle2 size={16} /> : idx + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-bold text-sm text-themeText group-hover:text-themeAccentBlue transition">
                            {problem.title}
                          </h3>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-themeInput border border-themeBorder text-themeTextSecondary font-medium">
                            {problem.category}
                          </span>
                        </div>
                        <p className="text-xs text-themeTextSecondary line-clamp-1 leading-relaxed">
                          {problem.description}
                        </p>
                      </div>
                    </div>

                    {/* Right badges */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1 ${diff.bg} ${diff.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${diff.dot}`} />
                        {problem.difficulty}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-yellow-500 font-bold">
                        <Star size={12} className="fill-yellow-500" />
                        {problem.points} pts
                      </span>
                    </div>
                  </div>

                  {/* Footer row */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-themeBorder">
                    <div className="flex items-center gap-3 text-[11px] text-themeTextSecondary">
                      <span className="flex items-center gap-1"><Clock size={11} /> {problem.timeLimit}</span>
                      <span className="flex items-center gap-1"><Code2 size={11} /> {problem.testCases.length} tests</span>
                    </div>
                    <span className="text-[11px] text-themeAccentBlue font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                      Solve Now <ChevronRight size={12} />
                    </span>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="py-16 text-center border border-dashed border-themeBorder rounded-2xl text-themeTextSecondary">
                <BookOpen size={32} className="mx-auto mb-3 text-themeTextSecondary/40" />
                <p className="text-sm">No problems match your filters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Leaderboard + Progress */}
        <div className="space-y-6">

          {/* Your Progress card */}
          <div className="glass-card p-5 border border-themeBorder">
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-themeText">
              <Award className="text-themeAccentPurple" size={16} />
              Your Progress
            </h2>

            {/* Progress bars per difficulty */}
            {['Easy', 'Medium', 'Hard'].map(diff => {
              const total = PROBLEMS.filter(p => p.difficulty === diff).length;
              const done  = PROBLEMS.filter(p => p.difficulty === diff && solvedProblems[p.id]).length;
              const pct   = total ? Math.round((done / total) * 100) : 0;
              const c = DIFF_CONFIG[diff];
              return (
                <div key={diff} className="mb-3">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className={c.color + ' font-semibold'}>{diff}</span>
                    <span className="text-themeTextSecondary">{done}/{total}</span>
                  </div>
                  <div className="h-1.5 bg-themeInput rounded-full overflow-hidden border border-themeBorder">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        diff === 'Easy' ? 'bg-themeAccentEmerald' : diff === 'Medium' ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <div className="mt-4 p-3 bg-themeAccentBlue/10 border border-themeAccentBlue/20 rounded-xl text-center">
              <div className="text-2xl font-bold text-themeAccentBlue">{totalScore}</div>
              <div className="text-[11px] text-themeTextSecondary">Total Points Earned</div>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="glass-card p-5 border border-themeBorder">
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-themeText">
              <Trophy className="text-yellow-500" size={16} />
              Leaderboard
            </h2>

            <div className="space-y-2">
              {combinedBoard.map(entry => (
                <div
                  key={entry.name}
                  className={`flex items-center gap-3 p-2.5 rounded-xl transition ${
                    entry.isMe
                      ? 'bg-themeAccentBlue/10 border border-themeAccentBlue/20'
                      : 'hover:bg-themeAccentBlue/5'
                  }`}
                >
                  {/* Rank badge */}
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                    entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-500' :
                    entry.rank === 2 ? 'bg-slate-400/20 text-themeTextSecondary' :
                    entry.rank === 3 ? 'bg-orange-700/20 text-orange-500' :
                    'bg-themeInput text-themeTextSecondary'
                  }`}>
                    {entry.rank <= 3 ? ['🥇','🥈','🥉'][entry.rank-1] : `#${entry.rank}`}
                  </div>

                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    entry.isMe
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-sm'
                      : 'bg-themeInput border border-themeBorder text-themeTextSecondary'
                  }`}>
                    {entry.avatar}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-themeText truncate">
                      {entry.name} {entry.isMe && <span className="text-themeAccentBlue">(You)</span>}
                    </div>
                    <div className="text-[10px] text-themeTextSecondary/70">{entry.solved} solved</div>
                  </div>

                  <div className="text-sm font-bold text-yellow-500 shrink-0">{entry.score}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Plagiarism notice */}
          <div className="p-4 bg-themeAccentBlue/10 border border-themeAccentBlue/20 rounded-2xl flex gap-3 text-xs text-themeAccentBlue font-semibold shadow-sm">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <p>All submissions are automatically scanned for plagiarism to ensure fair competition.</p>
          </div>
        </div>

      </div>

      {/* ── Problem Modal ─────────────────────────────────────── */}
      {selectedProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl h-[90vh] glass-card flex flex-col overflow-hidden border border-themeBorder shadow-premium rounded-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-themeBorder shrink-0 bg-themePanel">
              <div className="flex items-center gap-3">
                <div className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1 ${DIFF_CONFIG[selectedProblem.difficulty].bg} ${DIFF_CONFIG[selectedProblem.difficulty].color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${DIFF_CONFIG[selectedProblem.difficulty].dot}`} />
                  {selectedProblem.difficulty}
                </div>
                <h2 className="text-lg font-bold text-themeText">{selectedProblem.title}</h2>
                <span className="flex items-center gap-1 text-sm text-yellow-500 font-bold">
                  <Star size={13} className="fill-yellow-500" />
                  {selectedProblem.points} pts
                </span>
                {solvedProblems[selectedProblem.id] && (
                  <span className="flex items-center gap-1 text-xs text-themeAccentEmerald font-semibold bg-themeAccentEmerald/10 border border-themeAccentEmerald/20 px-2 py-0.5 rounded-lg shadow-sm">
                    <CheckCircle2 size={12} /> Solved
                  </span>
                )}
              </div>
              <button onClick={closeProblem} className="p-2 hover:bg-themeAccentBlue/10 rounded-xl transition text-themeTextSecondary hover:text-themeText">
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Two-column (description + code editor) */}
            <div className="flex-1 flex overflow-hidden">

              {/* Left: Problem Details */}
              <div className="w-[40%] border-r border-themeBorder flex flex-col overflow-hidden bg-themeInput/10">
                {/* Tabs */}
                <div className="flex border-b border-themeBorder shrink-0 bg-themePanel">
                  {['description', 'results'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2.5 text-xs font-semibold capitalize transition ${
                        activeTab === tab
                          ? 'text-themeAccentBlue border-b-2 border-themeAccentBlue bg-themeAccentBlue/5'
                          : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/5'
                      }`}
                    >{tab}</button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
                  {activeTab === 'description' ? (
                    <>
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-themeTextSecondary mb-2">Problem</h3>
                        <p className="text-sm text-themeTextSecondary leading-relaxed font-sans">{selectedProblem.description}</p>
                      </div>

                      {selectedProblem.examples.map((ex, i) => (
                        <div key={i}>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-themeTextSecondary mb-2">Example {i + 1}</h3>
                          <div className="bg-themeInput border border-themeBorder rounded-xl p-4 space-y-2 text-xs font-mono">
                            {ex.input && (
                              <div>
                                <span className="text-themeTextSecondary">Input: </span>
                                <span className="text-themeAccentBlue font-semibold">{ex.input}</span>
                              </div>
                            )}
                            <div>
                              <span className="text-themeTextSecondary">Output: </span>
                              <span className="text-themeAccentEmerald font-semibold">{ex.output}</span>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-themeTextSecondary mb-2">Constraints</h3>
                        <ul className="space-y-1">
                          {selectedProblem.constraints.map((c, i) => (
                            <li key={i} className="text-xs text-themeTextSecondary flex items-start gap-1.5">
                              <span className="text-themeAccentBlue mt-0.5">•</span> {c}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-themeTextSecondary">
                        <span className="flex items-center gap-1"><Clock size={11} /> Time: {selectedProblem.timeLimit}</span>
                        <span className="flex items-center gap-1"><Code2 size={11} /> Tests: {selectedProblem.testCases.length}</span>
                      </div>
                    </>
                  ) : (
                    /* Results Tab */
                    <div className="space-y-3">
                      {/* Loading States */}
                      {isCustomRunning && (
                        <div className="py-8 text-center text-themeTextSecondary text-xs flex items-center justify-center gap-2">
                          <RotateCcw size={14} className="animate-spin text-themeAccentBlue" />
                          Running code with custom input...
                        </div>
                      )}
                      {isRunning && (
                        <div className="py-8 text-center text-themeTextSecondary text-xs flex items-center justify-center gap-2">
                          <RotateCcw size={14} className="animate-spin text-themeAccentBlue" />
                          Running predefined test cases...
                        </div>
                      )}
                      {submitting && (
                        <div className="py-8 text-center text-themeTextSecondary text-xs flex items-center justify-center gap-2">
                          <RotateCcw size={14} className="animate-spin text-themeAccentBlue" />
                          Submitting solution and executing tests...
                        </div>
                      )}

                      {/* Custom input execution result */}
                      {customInputResult && (
                        <div className="p-4 rounded-xl border bg-themePanel border-themeBorder space-y-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-xs text-themeText flex items-center gap-1.5 uppercase tracking-wider">
                              <Terminal size={13} className="text-themeAccentBlue" />
                              Custom Run Output
                            </span>
                          </div>
                          
                          <div className="text-xs font-mono space-y-3">
                            <div>
                              <div className="text-[10px] text-themeTextSecondary mb-1 font-bold uppercase tracking-wider">Your Input:</div>
                              <pre className="bg-themeInput p-2.5 rounded-lg border border-themeBorder text-themeText max-h-[120px] overflow-y-auto custom-scrollbar whitespace-pre-wrap">{customInputResult.input || <span className="opacity-40 italic">Empty input</span>}</pre>
                            </div>
                            <div>
                              <div className="text-[10px] text-themeTextSecondary mb-1 font-bold uppercase tracking-wider">Your Output:</div>
                              <pre className={`bg-themeInput p-2.5 rounded-lg border border-themeBorder max-h-[200px] overflow-y-auto custom-scrollbar whitespace-pre-wrap ${customInputResult.error || customInputResult.output.toLowerCase().includes('error') ? 'text-rose-400 font-semibold' : 'text-themeAccentEmerald font-semibold'}`}>
                                {customInputResult.output}
                              </pre>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Submit verdict */}
                      {submitResult && (
                        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${
                          submitResult.passed
                            ? 'bg-themeAccentEmerald/10 border-themeAccentEmerald/35 text-themeAccentEmerald'
                            : 'bg-rose-500/10 border-rose-500/35 text-rose-500'
                        }`}>
                          {submitResult.passed ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                          <div>
                            <div className="font-bold text-sm">
                              {submitResult.passed
                                ? submitResult.alreadySolved ? 'Accepted (Already Solved)' : '🎉 Accepted! Points Awarded!'
                                : 'Wrong Answer'}
                            </div>
                            <div className="text-xs opacity-70">
                              {submitResult.results.filter(r => r.passed).length}/{submitResult.results.length} test cases passed
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Individual test case results */}
                      {(testResults || submitResult?.results)?.map((r, i) => (
                        <div key={i} className={`p-3.5 rounded-xl border text-xs font-mono ${
                          r.passed ? 'bg-themeAccentEmerald/10 border border-themeAccentEmerald/20' : 'bg-rose-500/10 border border-rose-500/20'
                        }`}>
                          <div className="flex items-center gap-2 mb-1">
                            {r.passed ? <CheckCircle2 size={13} className="text-themeAccentEmerald" /> : <XCircle size={13} className="text-rose-500" />}
                            <span className={r.passed ? 'text-themeAccentEmerald font-semibold' : 'text-rose-500 font-semibold'}>
                              Test {i + 1} — {r.passed ? 'Passed' : 'Failed'}
                            </span>
                          </div>
                          {/* Mask expected/actual outputs for pre-defined test cases */}
                          <div className="text-[11px] text-themeTextSecondary italic opacity-85 pl-5">
                            Expected output and actual outputs are hidden to maintain contest integrity.
                          </div>
                        </div>
                      ))}

                      {!testResults && !submitResult && !customInputResult && !isRunning && !submitting && !isCustomRunning && (
                        <div className="py-8 text-center text-themeTextSecondary/50 text-xs italic">
                          Run code, run tests, or submit to see results here.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Code Area */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Language label */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-themeBorder bg-themePanel shrink-0">
                  <span className="text-[11px] font-bold text-themeTextSecondary uppercase tracking-wider">{language || 'python'}</span>
                  <button
                    onClick={loadIntoEditor}
                    className="text-[11px] text-themeAccentBlue hover:underline flex items-center gap-1 transition font-bold"
                  >
                    <Zap size={11} /> Open in Editor
                  </button>
                </div>

                {/* Code textarea */}
                <div className="flex-1 overflow-hidden relative">
                  <textarea
                    ref={textareaRef}
                    value={localCode}
                    onChange={e => setLocalCode(e.target.value)}
                    className="absolute inset-0 w-full h-full bg-themeInput text-themeText text-sm font-mono p-4 resize-none outline-none focus:ring-0 border-none custom-scrollbar leading-relaxed"
                    spellCheck={false}
                    placeholder="Write your solution here..."
                  />
                </div>

                {/* Custom Input Section */}
                <div className="px-4 py-3 border-t border-themeBorder bg-themePanel shrink-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-themeTextSecondary flex items-center gap-1.5">
                      <Terminal size={11} className="text-themeAccentBlue" />
                      Custom Input
                    </label>
                  </div>
                  <textarea
                    value={customInput}
                    onChange={e => setCustomInput(e.target.value)}
                    placeholder="enter your input before clicking run"
                    className="w-full h-16 bg-themeInput text-xs font-mono p-2 rounded-lg border border-themeInputBorder focus:border-themeAccentBlue outline-none resize-none custom-scrollbar text-themeText placeholder:text-themeTextSecondary/40 transition-colors"
                  />
                </div>
 
                <div className="flex gap-2 px-4 py-3 border-t border-themeBorder bg-themePanel shrink-0">
                  <button
                    onClick={runCustomInput}
                    disabled={isRunning || submitting || isCustomRunning}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-themeInput border border-themeBorder hover:bg-themeAccentBlue/10 hover:border-themeAccentBlue/30 text-themeText text-xs font-bold rounded-xl transition disabled:opacity-50"
                  >
                    {isCustomRunning ? <RotateCcw size={13} className="animate-spin" /> : <Play size={13} />}
                    {isCustomRunning ? 'Running...' : 'Run Code'}
                  </button>
                  <button
                    onClick={runTests}
                    disabled={isRunning || submitting || isCustomRunning}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-themeInput border border-themeBorder hover:bg-themeAccentBlue/10 hover:border-themeAccentBlue/30 text-themeText text-xs font-bold rounded-xl transition disabled:opacity-50"
                  >
                    {isRunning ? <RotateCcw size={13} className="animate-spin" /> : <Code2 size={13} />}
                    {isRunning ? 'Running...' : 'Run Tests'}
                  </button>
                  <button
                    onClick={submitSolution}
                    disabled={isRunning || submitting || isCustomRunning}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-blue-900/30 disabled:opacity-50"
                  >
                    {submitting ? <RotateCcw size={13} className="animate-spin" /> : <Zap size={13} />}
                    {submitting ? 'Submitting...' : 'Submit Solution'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contests;

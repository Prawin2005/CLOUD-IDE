import React, { useState, useEffect } from 'react';
import { useAetherStore } from '../store/useAetherStore';
import { 
  ShieldCheck, AlertTriangle, CheckCircle2, Scan, 
  FileText, RefreshCw, Sliders, Play
} from 'lucide-react';

const Plagiarism = () => {
  const { 
    code, 
    language,
    plagiarismResult, 
    isScanningPlagiarism, 
    plagiarismError, 
    autoScanPlagiarism,
    setAutoScanPlagiarism,
    scanPlagiarism 
  } = useAetherStore();

  const [customCode, setCustomCode] = useState('');
  const [useEditorCode, setUseEditorCode] = useState(true);
  const [selectedMatchIndex, setSelectedMatchIndex] = useState(null);

  // Auto scan on load if active code exists and autoScan is true
  useEffect(() => {
    if (autoScanPlagiarism && code && code.trim() !== '' && !plagiarismResult && !isScanningPlagiarism) {
      scanPlagiarism();
    }
  }, [autoScanPlagiarism, code]); // eslint-disable-line

  const handleScan = () => {
    if (useEditorCode) {
      scanPlagiarism();
    } else {
      scanPlagiarism(customCode);
    }
  };

  return (
    <div className="p-8 text-themeText h-full overflow-y-auto custom-scrollbar transition-colors">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <ShieldCheck className="text-themeAccentBlue animate-pulse-glow" size={32} />
            Plagiarism Checker
          </h1>
          <p className="text-themeTextSecondary text-sm mt-1">
            Auto-scan code submissions for duplicate source repositories, public assets, and AI signatures.
          </p>
        </div>

        {/* Auto Scan Toggle Control */}
        <div className="flex items-center gap-3 glass-panel rounded-2xl px-4 py-3">
          <Sliders className="text-themeAccentBlue" size={18} />
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-themeText">Auto Plagiarism Checker</span>
            <span className="text-[10px] text-themeTextSecondary">Scan code automatically on save</span>
          </div>
          <button 
            onClick={() => setAutoScanPlagiarism(!autoScanPlagiarism)}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
              autoScanPlagiarism ? 'bg-themeAccentBlue' : 'bg-themeBorder'
            }`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
              autoScanPlagiarism ? 'translate-x-6' : 'translate-x-0'
            }`} />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Side: Scan Trigger and Results Info */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Scan Config Panel */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-themeText">
              <Scan size={18} className="text-themeAccentBlue" />
              Configure Scan Target
            </h2>

            <div className="flex gap-4 mb-4">
              <button
                onClick={() => setUseEditorCode(true)}
                className={`flex-1 py-2.5 px-4 rounded-xl border text-sm font-semibold transition ${
                  useEditorCode 
                    ? 'bg-themeAccentBlue/10 border-themeAccentBlue/30 text-themeAccentBlue' 
                    : 'border-themeBorder bg-themeInput text-themeTextSecondary hover:bg-themeAccentBlue/5 hover:text-themeText'
                }`}
              >
                Scan Active Editor Code ({language})
              </button>
              <button
                onClick={() => setUseEditorCode(false)}
                className={`flex-1 py-2.5 px-4 rounded-xl border text-sm font-semibold transition ${
                  !useEditorCode 
                    ? 'bg-themeAccentBlue/10 border-themeAccentBlue/30 text-themeAccentBlue' 
                    : 'border-themeBorder bg-themeInput text-themeTextSecondary hover:bg-themeAccentBlue/5 hover:text-themeText'
                }`}
              >
                Scan Custom Input Code
              </button>
            </div>

            {!useEditorCode && (
              <textarea
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="Paste code snippet here to analyze for plagiarism..."
                className="w-full h-40 bg-themeInput border border-themeInputBorder rounded-xl p-4 text-sm font-mono text-themeText focus:outline-none focus:border-themeInputFocus mb-4 custom-scrollbar transition-colors placeholder:text-themeTextSecondary/40"
              />
            )}

            {useEditorCode && (
              <div className="bg-themeInput border border-themeBorder rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center text-xs text-themeTextSecondary mb-2 font-mono">
                  <span>Current Editor Snapshot</span>
                  <span>{code ? code.split('\n').length : 0} Lines</span>
                </div>
                <pre className="text-xs font-mono text-themeTextSecondary max-h-32 overflow-y-auto custom-scrollbar whitespace-pre-wrap line-clamp-4">
                  {code || '// No code written in the editor yet.'}
                </pre>
              </div>
            )}

            <button
              onClick={handleScan}
              disabled={isScanningPlagiarism || (useEditorCode && (!code || code.trim() === '')) || (!useEditorCode && !customCode.trim())}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:pointer-events-none"
            >
              {isScanningPlagiarism ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  Running AI Forensics Scan...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Trigger Plagiarism Analysis
                </>
              )}
            </button>
          </div>

          {/* Plagiarism Scan Results Dashboard */}
          {plagiarismResult && (
            <div className="glass-card p-6 space-y-6">
              
              {/* Dials & Gauges */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Gauge 1: Similarity Match Score */}
                <div className="flex items-center gap-5 p-4 rounded-2xl bg-themeInput border border-themeBorder">
                  <div className="relative flex items-center justify-center shrink-0">
                    <svg className="w-24 h-24 transform -rotate-90">
                      <circle cx="48" cy="48" r="40" stroke="var(--border-color)" strokeWidth="8" fill="transparent" />
                      <circle cx="48" cy="48" r="40" 
                        stroke={plagiarismResult.score >= 50 ? '#ef4444' : plagiarismResult.score >= 25 ? '#f59e0b' : '#10b981'} 
                        strokeWidth="8" 
                        fill="transparent" 
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 - (251.2 * plagiarismResult.score) / 100}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <span className="absolute text-xl font-bold font-mono text-themeText">
                      {plagiarismResult.score}%
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-themeText">Copy Match Index</h3>
                    <p className="text-xs text-themeTextSecondary mt-1">Similarity rating with existing web libraries or templates.</p>
                    <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-2 ${
                      plagiarismResult.score >= 50 ? 'bg-red-950/60 text-red-400 border border-red-800/30' : 
                      plagiarismResult.score >= 25 ? 'bg-yellow-950/60 text-yellow-400 border border-yellow-800/30' : 
                      'bg-green-950/60 text-green-400 border border-green-800/30'
                    }`}>
                      {plagiarismResult.score >= 50 ? 'Critical Match Risk' : plagiarismResult.score >= 25 ? 'Moderate Copy risk' : 'Clean & Unique'}
                    </span>
                  </div>
                </div>

                {/* Gauge 2: AI Signature probability */}
                <div className="flex items-center gap-5 p-4 rounded-2xl bg-themeInput border border-themeBorder">
                  <div className="relative flex items-center justify-center shrink-0">
                    <svg className="w-24 h-24 transform -rotate-90">
                      <circle cx="48" cy="48" r="40" stroke="var(--border-color)" strokeWidth="8" fill="transparent" />
                      <circle cx="48" cy="48" r="40" 
                        stroke={plagiarismResult.aiProbability >= 70 ? '#8b5cf6' : plagiarismResult.aiProbability >= 40 ? '#3b82f6' : '#10b981'} 
                        strokeWidth="8" 
                        fill="transparent" 
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 - (251.2 * plagiarismResult.aiProbability) / 100}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <span className="absolute text-xl font-bold font-mono text-themeAccentPurple">
                      {plagiarismResult.aiProbability}%
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-themeText">AI Signature Likelihood</h3>
                    <p className="text-xs text-themeTextSecondary mt-1">Probability index of generation by LLMs like GPT or Gemini.</p>
                    <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-2 ${
                      plagiarismResult.aiProbability >= 70 ? 'bg-purple-950/60 text-purple-400 border border-purple-800/30' : 
                      plagiarismResult.aiProbability >= 40 ? 'bg-blue-950/60 text-blue-400 border border-blue-800/30' : 
                      'bg-green-950/60 text-green-400 border border-green-800/30'
                    }`}>
                      {plagiarismResult.aiProbability >= 70 ? 'Likely AI Autogenerated' : plagiarismResult.aiProbability >= 40 ? 'Mixed Human/AI' : 'Organic Code Signature'}
                    </span>
                  </div>
                </div>

              </div>

              {/* Summary Text */}
              <div className="p-4 bg-themeInput border border-themeBorder rounded-2xl">
                <h4 className="text-xs font-bold uppercase tracking-wider text-themeTextSecondary mb-1">Scan Findings Summary</h4>
                <p className="text-sm text-themeText leading-relaxed font-sans">{plagiarismResult.summary}</p>
              </div>

              {/* Code Snippet Highlight comparisons */}
              {plagiarismResult.matches && plagiarismResult.matches.length > 0 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-themeText">Matching Snippet Comparison</h4>
                    <span className="text-xs text-themeTextSecondary font-medium">Select a source match on the right to compare</span>
                  </div>

                  {selectedMatchIndex !== null && plagiarismResult.matches[selectedMatchIndex] ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Left: Flagged user section */}
                      <div className="bg-themeInput border border-red-500/20 rounded-xl p-4">
                        <div className="flex justify-between text-xs font-semibold text-red-400 mb-2 border-b border-red-500/10 pb-1">
                          <span>Flagged Candidate Lines</span>
                          <span>Lines {plagiarismResult.matches[selectedMatchIndex].lineStart || '1'}-{plagiarismResult.matches[selectedMatchIndex].lineEnd || 'End'}</span>
                        </div>
                        <pre className="text-xs font-mono text-themeText whitespace-pre-wrap max-h-56 overflow-y-auto custom-scrollbar bg-red-950/10 p-2 rounded border border-red-950/20">
                          {plagiarismResult.matches[selectedMatchIndex].snippet}
                        </pre>
                      </div>

                      {/* Right: Flagged Source detail */}
                      <div className="bg-themeInput border border-blue-500/20 rounded-xl p-4">
                        <div className="flex justify-between text-xs font-semibold text-themeAccentBlue mb-2 border-b border-blue-500/10 pb-1">
                          <span>Source Matching Database</span>
                          <span>{plagiarismResult.matches[selectedMatchIndex].source}</span>
                        </div>
                        <p className="text-xs text-themeTextSecondary leading-relaxed bg-blue-950/10 border border-blue-950/20 rounded p-2 mb-2">
                          <strong className="text-themeText">Explanation:</strong> {plagiarismResult.matches[selectedMatchIndex].explanation}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-themeTextSecondary border border-dashed border-themeBorder rounded-2xl bg-themeInput">
                      Click a matching source card on the right-hand panel to view detailed code comparisons here.
                    </div>
                  )}
                </div>
              )}

              {/* Style Fingerprint Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-themeInput border border-themeBorder rounded-2xl">
                  <h4 className="text-xs font-bold text-themeTextSecondary uppercase tracking-wider mb-1">Variable &amp; Style Fingerprint</h4>
                  <p className="text-xs text-themeText">{plagiarismResult.styleFingerprint.namingAnomalies}</p>
                </div>
                <div className="p-4 bg-themeInput border border-themeBorder rounded-2xl">
                  <h4 className="text-xs font-bold text-themeTextSecondary uppercase tracking-wider mb-1">Algorithmic Construct Comparison</h4>
                  <p className="text-xs text-themeText">{plagiarismResult.styleFingerprint.complexitySignature}</p>
                </div>
              </div>

            </div>
          )}

          {/* Initial Info Panel when no result exists */}
          {!plagiarismResult && !isScanningPlagiarism && (
            <div className="p-12 text-center border border-dashed border-themeBorder rounded-3xl flex flex-col items-center justify-center">
              <ShieldCheck className="text-themeTextSecondary/30 mb-4" size={48} />
              <h3 className="text-base font-bold text-themeTextSecondary mb-2">No Plagiarism Results</h3>
              <p className="text-xs text-themeTextSecondary max-w-sm">
                Select your source code, configure scan criteria, and trigger the plagiarism analysis to generate a forensic similarity report.
              </p>
            </div>
          )}

          {/* Error Message */}
          {plagiarismError && (
            <div className="p-4 bg-red-950/20 border border-red-800/30 text-red-400 rounded-2xl flex items-center gap-3 text-sm">
              <AlertTriangle size={18} className="shrink-0" />
              <span>{plagiarismError}</span>
            </div>
          )}

        </div>

        {/* Right Side: Source Match List Cards */}
        <div className="space-y-6">
          <div className="glass-card p-6 h-full flex flex-col">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-themeText">
              <FileText size={18} className="text-themeAccentBlue" />
              Database Matches
            </h2>

            {plagiarismResult && plagiarismResult.matches && plagiarismResult.matches.length > 0 ? (
              <div className="space-y-3 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                {plagiarismResult.matches.map((match, idx) => (
                  <div 
                    key={idx}
                    onClick={() => setSelectedMatchIndex(selectedMatchIndex === idx ? null : idx)}
                    className={`p-4 rounded-xl border transition cursor-pointer text-left ${
                      selectedMatchIndex === idx 
                        ? 'bg-themeAccentBlue/10 border-themeAccentBlue/40 text-themeText' 
                        : 'bg-themeInput border-themeBorder text-themeTextSecondary hover:bg-themeAccentBlue/5 hover:text-themeText'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <div className="font-semibold text-xs text-themeText line-clamp-1 flex items-center gap-1.5">
                        <FileText size={12} className="text-themeAccentBlue shrink-0" />
                        {match.source}
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold shrink-0 ${
                        match.similarity >= 70 ? 'bg-red-950/60 text-red-400' :
                        match.similarity >= 40 ? 'bg-yellow-950/60 text-yellow-400' :
                        'bg-green-950/60 text-green-400'
                      }`}>
                        {match.similarity}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-themeBorder text-[10px] text-themeTextSecondary">
                      <span className="flex items-center gap-1">
                        Confidence: 
                        <strong className={`font-semibold ${
                          match.confidence === 'High' ? 'text-red-400' :
                          match.confidence === 'Medium' ? 'text-yellow-400' : 'text-themeAccentEmerald'
                        }`}>{match.confidence}</strong>
                      </span>
                      <span className="flex items-center gap-0.5 text-themeAccentBlue font-semibold">
                        {selectedMatchIndex === idx ? 'Close Details' : 'View Code Comparison'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : plagiarismResult ? (
              <div className="p-8 text-center text-xs text-themeTextSecondary italic flex-1 flex items-center justify-center">
                No matching repositories or duplicates found. Code is highly original!
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-themeTextSecondary italic flex-1 flex items-center justify-center">
                Trigger a scan to inspect matching databases.
              </div>
            )}

            {/* Extra Pro Tips block */}
            <div className="mt-6 p-4 bg-themeAccentBlue/10 border border-themeAccentBlue/20 rounded-xl flex gap-3 text-xs text-themeAccentBlue">
              <CheckCircle2 size={16} className="shrink-0 text-themeAccentBlue" />
              <div>
                <strong className="block mb-0.5">Automated Auditing</strong>
                Plagiarism scanning checks standard algorithmic sites (LeetCode, GitHub, HackerRank) and references structure variables.
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Plagiarism;

import React, { useState } from 'react';
import { Play, RotateCcw, Bot, Sparkles, MessageCircle, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAetherStore } from '../../store/useAetherStore';
import { useAccess } from '../../hooks/useAccess';
import AICodeReview from '../AI/AICodeReview';
import AIChatbot from '../AI/AIChatbot';
import { getLanguageIcon } from './LanguageIcons';

const ExecutionPanel = () => {
  const navigate = useNavigate();
  const { isPro, isLanguageAllowed } = useAccess();
  const [modalOpen, setModalOpen] = useState(false);
  const [lockedLang, setLockedLang] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const {
    language, setLanguage,
    userInput, setUserInput,
    executionOutput, setExecutionOutput,
    isRunning, runCode,
    isReviewing, reviewCode,
  } = useAetherStore();

  // 'runner' = Input/Output tab | 'review' = AI Review tab
  const [activeTab, setActiveTab] = useState('runner');

  const languages = [
    { value: 'python',     label: 'Python'     },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'java',       label: 'Java'       },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'csharp',     label: 'C#'         },
    { value: 'c',          label: 'C'          },
    { value: 'cpp',        label: 'C++'        },
    { value: 'go',         label: 'Go'         },
    { value: 'rust',       label: 'Rust'       },
    { value: 'swift',      label: 'Swift'      },
  ];

  const handleReview = () => {
    setActiveTab('review');
    reviewCode();
  };

  return (
    <div className="flex flex-col h-full bg-themeBase overflow-hidden transition-colors duration-500">

      {/* ── Top Bar: Language Select + Run + Review ─────── */}
      <div className="flex-shrink-0 px-3 py-2.5 border-b border-themeBorder bg-themePanel">

        {/* Language selector */}
        <div className="relative mb-2.5">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between bg-themeInput text-xs border border-themeInputBorder rounded-lg px-2.5 py-2 outline-none focus:border-themeAccentBlue text-themeText transition-all hover:border-themeBorder"
          >
            <div className="flex items-center gap-2">
              {getLanguageIcon(language)}
              <span className="font-semibold text-themeText">{languages.find(l => l.value === language)?.label}</span>
            </div>
            <ChevronDown size={14} className={`text-themeTextSecondary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && (
            <>
              <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)} />
              <div className="absolute left-0 right-0 mt-1.5 bg-themeInput border border-themeBorder rounded-xl shadow-premium z-50 py-1.5 max-h-[450px] overflow-y-auto custom-scrollbar animate-fade-in">
                {languages.map(lang => {
                  const allowed = isLanguageAllowed(lang.value);
                  const isSelected = lang.value === language;
                  return (
                    <button
                      key={lang.value}
                      onClick={() => {
                        if (allowed) {
                          setLanguage(lang.value);
                        } else {
                          setLockedLang(lang);
                          setModalOpen(true);
                        }
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-all ${
                        isSelected
                          ? 'bg-themeAccentBlue/10 text-themeAccentBlue font-semibold'
                          : 'text-themeTextSecondary hover:text-themeText hover:bg-themeInput'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {getLanguageIcon(lang.value)}
                        <span>{lang.label}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!allowed && (
                          <span className="text-[10px] text-themeAccentPurple font-semibold bg-themeAccentPurple/10 px-1.5 py-0.5 rounded-full">
                            Pro
                          </span>
                        )}
                        {isSelected && <span className="text-themeAccentBlue font-bold">✓</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Action Buttons Row */}
        <div className="flex gap-2">

          {/* Run Button */}
          <button
            id="run-code-btn"
            onClick={runCode}
            disabled={isRunning}
            className="flex-1 flex items-center justify-center gap-1.5 bg-themeAccentBlue hover:brightness-110 disabled:bg-themeAccentBlue/40 disabled:cursor-not-allowed text-white px-3 py-2.5 rounded-lg transition-all text-xs font-semibold shadow-md active:scale-95 hover:scale-[1.01]"
          >
            {isRunning
              ? <RotateCcw size={13} className="animate-spin" />
              : <Play size={13} />
            }
            {isRunning ? 'Running...' : 'Run'}
          </button>

          {/* AI Review Button */}
          <button
            id="ai-review-btn"
            onClick={handleReview}
            disabled={isReviewing}
            className="flex-1 flex items-center justify-center gap-1.5 bg-themeAccentPurple hover:brightness-110 disabled:bg-themeAccentPurple/40 disabled:cursor-not-allowed text-white px-3 py-2.5 rounded-lg transition-all text-xs font-semibold shadow-md active:scale-95 hover:scale-[1.01] relative overflow-hidden group"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            {isReviewing
              ? <Bot size={13} className="animate-pulse" />
              : <Sparkles size={13} />
            }
            {isReviewing ? 'Reviewing...' : 'Review'}
          </button>

        </div>
      </div>

      {/* ── Tab Bar ──────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex border-b border-themeBorder bg-themePanel">
        <button
          onClick={() => setActiveTab('runner')}
          className={`flex-1 py-2 text-xs font-semibold transition-all ${
            activeTab === 'runner'
              ? 'text-themeAccentBlue border-b-2 border-themeAccentBlue bg-themeAccentBlue/5'
              : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/5'
          }`}
        >
          ▶ Runner
        </button>
        <button
          onClick={() => setActiveTab('review')}
          className={`flex-1 py-2 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'review'
              ? 'text-themeAccentPurple border-b-2 border-themeAccentPurple bg-themeAccentPurple/5'
              : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentPurple/5'
          }`}
        >
          <Bot size={11} /> AI Review
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'chat'
              ? 'text-themeAccentEmerald border-b-2 border-themeAccentEmerald bg-themeAccentEmerald/5'
              : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentEmerald/5'
          }`}
        >
          <MessageCircle size={11} /> AI Chat {!isPro && '🔒'}
        </button>
      </div>

      {/* ── Content Area ─────────────────────────────────── */}
      <div className="flex-1 overflow-hidden">

        {/* Runner Tab */}
        {activeTab === 'runner' && (
          <div className="flex flex-col h-full">

            {/* Input */}
            <div className="flex-1 p-3 flex flex-col min-h-0 border-b border-themeBorder">
              <label className="text-[10px] font-bold uppercase text-themeTextSecondary mb-1.5 tracking-widest">
                Stdin Input
              </label>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                className="flex-1 w-full bg-themeInput p-2.5 rounded-lg text-xs font-mono outline-none resize-none border border-themeInputBorder focus:border-themeAccentBlue text-themeText placeholder:text-themeTextSecondary/30 transition-colors custom-scrollbar"
                placeholder="enter your input before running the program"
              />
            </div>

            {/* Output */}
            <div className="flex-1 p-3 flex flex-col min-h-0">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-bold uppercase text-themeTextSecondary tracking-widest">
                  Output
                </label>
                <button
                  onClick={() => setExecutionOutput('')}
                  className="text-[10px] text-themeTextSecondary hover:text-themeText transition-colors px-1.5 py-0.5 rounded hover:bg-themeAccentBlue/10"
                >
                  Clear
                </button>
              </div>
              <div className="flex-1 w-full bg-themeInput p-2.5 rounded-lg text-xs font-mono overflow-auto whitespace-pre-wrap border border-themeInputBorder text-themeText custom-scrollbar">
                {executionOutput
                  ? <span className={executionOutput.toLowerCase().includes('error') ? 'text-rose-500 font-semibold' : 'text-themeText'}>
                      {executionOutput}
                    </span>
                  : <span className="text-themeTextSecondary/40 italic">Output will appear here after running...</span>
                }
              </div>
            </div>

          </div>
        )}

        {/* AI Review Tab */}
        {activeTab === 'review' && (
          <div className="h-full">
            <AICodeReview />
          </div>
        )}

        {/* AI Chat Tab */}
        {activeTab === 'chat' && (
          <div className="h-full">
            <AIChatbot />
          </div>
        )}

      </div>

      {/* ── Upgrade Modal for Locked Languages ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-card max-w-sm w-full p-6 border border-themeBorder rounded-2xl shadow-premium relative text-center">
            <div className="w-12 h-12 rounded-full bg-themeAccentBlue/10 text-themeAccentBlue flex items-center justify-center mx-auto mb-4 border border-themeAccentBlue/20 shadow-md">
              <Sparkles size={20} className="animate-pulse" />
            </div>
            <h3 className="text-base font-bold text-themeText mb-2">Unlock {lockedLang?.label}</h3>
            <p className="text-themeTextSecondary text-xs leading-relaxed mb-6">
              {lockedLang?.label} is a Pro features execution environment. Upgrade your plan to get access to all 10 languages, advanced AI assistant chats, and mock interview proctor rooms.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 border border-themeBorder text-themeTextSecondary hover:text-themeText hover:bg-themeInput rounded-xl text-[11px] font-bold uppercase transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setModalOpen(false);
                  navigate('/subscription');
                }}
                className="flex-1 py-2.5 btn-gradient text-white rounded-xl text-[11px] font-bold uppercase shadow-md transition"
              >
                Upgrade
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExecutionPanel;

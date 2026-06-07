import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, Send, Trash2, AlertTriangle, Sparkles,
  User, Copy, Check, Code2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAetherStore } from '../../store/useAetherStore';
import { useAccess } from '../../hooks/useAccess';

/* ─── Markdown-lite renderer ─────────────────────────────────────── */
function formatMessage(text) {
  if (!text) return null;

  const parts = [];
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    // Push text before code block
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'code', lang: match[1] || '', content: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }

  // Push remaining text
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return parts;
}

function InlineText({ text }) {
  // Bold
  let processed = text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-themeText font-bold">$1</strong>');
  // Inline code
  processed = processed.replace(/`([^`]+)`/g, '<code class="bg-themeAccentPurple/10 text-themeAccentPurple px-1.5 py-0.5 rounded text-[11px] font-mono">$1</code>');
  // Line breaks
  processed = processed.replace(/\n/g, '<br/>');

  return <span dangerouslySetInnerHTML={{ __html: processed }} />;
}

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-2 rounded-xl overflow-hidden border border-themeInputBorder bg-themeInput">
      <div className="flex items-center justify-between px-3 py-1.5 bg-themeCard/50 border-b border-themeBorder">
        <div className="flex items-center gap-1.5">
          <Code2 size={11} className="text-themeTextSecondary/70" />
          <span className="text-[10px] text-themeTextSecondary font-mono uppercase font-bold">{lang || 'code'}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-themeTextSecondary hover:text-themeText transition-colors px-1.5 py-0.5 rounded hover:bg-themeCard"
        >
          {copied ? <Check size={10} className="text-themeAccentEmerald" /> : <Copy size={10} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 text-[11px] font-mono text-themeText overflow-x-auto whitespace-pre-wrap leading-relaxed custom-scrollbar">
        {code}
      </pre>
    </div>
  );
}

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  const parts = formatMessage(msg.text);

  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5 shadow-sm ${
        isUser
          ? 'bg-gradient-to-br from-blue-600 to-cyan-500'
          : 'bg-gradient-to-br from-violet-600 to-purple-600'
      }`}>
        {isUser ? <User size={13} className="text-white" /> : <Bot size={13} className="text-white" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
        isUser
          ? 'bg-themeAccentBlue/10 border border-themeAccentBlue/20 text-themeText rounded-tr-md'
          : 'bg-themeCard border border-themeBorder text-themeText rounded-tl-md'
      }`}>
        {parts && parts.map((part, i) =>
          part.type === 'code'
            ? <CodeBlock key={i} lang={part.lang} code={part.content} />
            : <InlineText key={i} text={part.content} />
        )}
        <div className={`text-[9px] mt-1.5 ${isUser ? 'text-themeAccentBlue/70 text-right font-medium' : 'text-themeTextSecondary/50 font-medium'}`}>
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5">
      <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br from-violet-600 to-purple-600">
        <Bot size={13} className="text-white" />
      </div>
      <div className="bg-themeCard border border-themeBorder rounded-2xl rounded-tl-md px-4 py-3 flex items-center gap-1.5 shadow-sm">
        <div className="w-1.5 h-1.5 rounded-full bg-themeAccentPurple animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-1.5 h-1.5 rounded-full bg-themeAccentPurple animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-1.5 h-1.5 rounded-full bg-themeAccentPurple animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */
const AIChatbot = () => {
  const navigate = useNavigate();
  const { canUseAI } = useAccess();

  const {
    chatMessages, isChatting, chatError,
    sendChatMessage, clearChat, language
  } = useAetherStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatting]);

  if (!canUseAI) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-themeBase text-themeText relative overflow-hidden transition-colors">
        <div className="absolute inset-0 bg-mesh opacity-10 pointer-events-none" />
        <div className="relative z-10 glass-card p-6 border border-themeBorder rounded-2xl max-w-[280px] shadow-premium">
          <div className="w-12 h-12 rounded-full bg-themeAccentPurple/10 text-themeAccentPurple flex items-center justify-center mx-auto mb-4 border border-themeAccentPurple/25 shadow-lg shadow-purple-500/10">
            <Bot size={22} className="animate-pulse text-themeAccentPurple" />
          </div>
          <h3 className="text-sm font-bold text-themeText mb-2">AI Coding Assistant</h3>
          <p className="text-themeTextSecondary text-[11px] leading-relaxed mb-6">
            Unlock our premium AI Chat Bot to ask programming questions, explain bugs, and request context-aware code suggestions.
          </p>
          <button
            onClick={() => navigate('/subscription')}
            className="w-full py-2.5 btn-gradient text-white rounded-xl text-[11px] font-bold uppercase tracking-wider shadow active:scale-95 transition-transform"
          >
            Upgrade to Pro
          </button>
        </div>
      </div>
    );
  }

  const handleSend = () => {
    if (!input.trim() || isChatting) return;
    sendChatMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-themeBase text-themeText overflow-hidden transition-colors">

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-themeBorder bg-themePanel flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 shadow-sm">
              <Sparkles size={14} className="text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-themeAccentEmerald border-2 border-themePanel" />
          </div>
          <div>
            <span className="text-sm font-bold text-themeText">AI Bot</span>
            <span className="ml-2 text-[10px] text-themeTextSecondary font-mono font-semibold uppercase">{language}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {chatMessages.length > 1 && (
            <button
              onClick={clearChat}
              className="p-1.5 rounded-md text-themeTextSecondary hover:text-rose-500 hover:bg-rose-500/10 transition-all"
              title="Clear chat"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Messages ────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
        {chatMessages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {/* Typing Indicator */}
        {isChatting && <TypingIndicator />}

        {/* Error Notice */}
        {chatError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs">
            <AlertTriangle size={14} className="text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-rose-500 font-semibold mb-0.5">Error</p>
              <p className="text-rose-300">{chatError}</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Area ──────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-3 py-2.5 border-t border-themeBorder bg-themePanel">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask AI Bot anything..."
              rows={1}
              className="w-full bg-themeInput px-3 py-2.5 pr-10 rounded-xl text-xs font-normal outline-none resize-none border border-themeInputBorder focus:border-themeAccentPurple/50 text-themeText placeholder:text-themeTextSecondary/40 transition-all custom-scrollbar"
              style={{ minHeight: '38px', maxHeight: '100px' }}
              disabled={isChatting}
            />
          </div>
          <button
            id="chat-send-btn"
            onClick={handleSend}
            disabled={isChatting || !input.trim()}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-themeAccentPurple hover:brightness-110 disabled:bg-themeAccentPurple/30 disabled:cursor-not-allowed text-white transition-all active:scale-90 flex-shrink-0 shadow-sm"
          >
            <Send size={14} />
          </button>
        </div>
        <p className="text-[9px] text-themeTextSecondary/40 mt-1.5 text-center font-medium">
          AI Bot has context of your active editor code
        </p>
      </div>
    </div>
  );
};

export default AIChatbot;

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAetherStore } from '../store/useAetherStore';
import { useAccess } from '../hooks/useAccess';
import { 
  Video, VideoOff, Mic, MicOff, ScreenShare, AlertCircle, 
  HelpCircle, Clipboard, Star, CheckCircle, Save, Sparkles, RefreshCw
} from 'lucide-react';

const QUESTIONS = [
  {
    title: "1. Reverse Words in a String",
    description: "Given an input string s, reverse the order of the words. A word is defined as a sequence of non-space characters. The words in s will be separated by at least one space.",
    constraints: "Time: O(N) | Space: O(N)",
    starter: "def reverseWords(s: str) -> str:\n    pass"
  },
  {
    title: "2. Implement Debounce in JavaScript",
    description: "Create a debounce function that delays invoking a given function until after wait milliseconds have elapsed since the last time the debounced function was invoked.",
    constraints: "Time: O(1) | Space: O(1)",
    starter: "function debounce(func, wait) {\n    return function(...args) {\n        // implementation here\n    };\n}"
  },
  {
    title: "3. Validate Binary Search Tree",
    description: "Given the root of a binary tree, determine if it is a valid binary search tree (BST). A valid BST is defined such that left subtrees contain keys less than root, and right contains keys greater.",
    constraints: "Time: O(N) | Space: O(N) stack space",
    starter: "def isValidBST(root: TreeNode) -> bool:\n    pass"
  }
];

const SIMULATED_PROCTOR_EVENTS = [
  "Session initialized safely.",
  "Webcam stream established successfully.",
  "Gaze tracking calibration complete. User focus: Editor.",
  "System audit: Audio volume levels within normal range.",
  "Warning: Candidate gaze shifted off-screen (duration: 3s).",
  "Focus restored: Editor.",
  "System audit: No external software overlay detected.",
  "Warning: Potential secondary person voice detected in background.",
  "Focus restored: Editor. Code typing rate normal."
];

const Interview = () => {
  const navigate = useNavigate();
  const { canUseInterview } = useAccess();

  const { 
    interviewNotes, 
    currentQuestionIndex, 
    hintText, 
    isLoadingHint,
    setInterviewNotes,
    setCurrentQuestionIndex,
    requestInterviewHint
  } = useAetherStore();



  // Video streams refs & state
  const localVideoRef = useRef(null);
  const [videoStream, setVideoStream] = useState(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Simulated metrics and proctoring
  const [proctorLogs, setProctorLogs] = useState([
    { time: "00:02", message: "Session initialized safely.", severity: "info" },
    { time: "00:05", message: "Webcam stream established successfully.", severity: "info" }
  ]);
  const [complianceScore, setComplianceScore] = useState(100);
  const [duration, setDuration] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [rating, setRating] = useState(4);

  // Start candidate camera feed on component mount
  useEffect(() => {
    let streamInstance = null;
    const startCamera = async () => {
      try {
        setCameraError(null);
        streamInstance = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: "user" },
          audio: true
        });
        setVideoStream(streamInstance);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = streamInstance;
        }
      } catch (err) {
        console.error('Camera access failed:', err);
        setCameraError('Webcam/Microphone blocked or not found. Please enable permission to start candidate live feed.');
      }
    };

    startCamera();

    // Timer tick for interview duration
    const timer = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    // Proctor log simulation intervals
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const proctorTimer = setInterval(() => {
      const randomMsgIndex = Math.floor(Math.random() * SIMULATED_PROCTOR_EVENTS.length);
      const msg = SIMULATED_PROCTOR_EVENTS[randomMsgIndex];
      let severity = "info";
      
      if (msg.includes("Warning")) {
        severity = msg.includes("Secondary") ? "high" : "medium";
        setComplianceScore(prev => Math.max(70, prev - 4));
      } else {
        setComplianceScore(prev => Math.min(100, prev + 1));
      }

      setProctorLogs(prev => [
        ...prev, 
        { time: new Date().toISOString().substr(14, 5), message: msg, severity }
      ].slice(-8));
    }, 12000);

    return () => {
      if (streamInstance) {
        streamInstance.getTracks().forEach(track => track.stop());
      }
      clearInterval(timer);
      clearInterval(proctorTimer);
    };
  }, []); // eslint-disable-line

  // Sync video enable/disable track settings
  useEffect(() => {
    if (videoStream) {
      videoStream.getVideoTracks().forEach(track => {
        track.enabled = videoEnabled;
      });
    }
  }, [videoEnabled, videoStream]);

  // Sync audio enable/disable track settings
  useEffect(() => {
    if (videoStream) {
      videoStream.getAudioTracks().forEach(track => {
        track.enabled = audioEnabled;
      });
    }
  }, [audioEnabled, videoStream]);

  if (!canUseInterview) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 md:p-12 text-center bg-themeBase text-themeText relative overflow-hidden transition-colors">
        <div className="absolute inset-0 bg-mesh opacity-10 pointer-events-none" />
        {/* Decorative background orbs */}
        <div className="absolute top-10 right-10 w-72 h-72 bg-themeAccentBlue/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-themeAccentPurple/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10 glass-card p-8 md:p-10 border border-themeBorder rounded-2xl max-w-md shadow-premium">
          <div className="w-16 h-16 rounded-full bg-themeAccentBlue/10 text-themeAccentBlue flex items-center justify-center mx-auto mb-6 border border-themeAccentBlue/20 shadow-lg shadow-indigo-500/10">
            <Video size={28} className="animate-float" />
          </div>
          <h2 className="text-2xl font-extrabold text-gradient mb-3">Live Mock Interview Room</h2>
          <p className="text-themeTextSecondary text-xs leading-relaxed mb-8">
            Experience our premium candidate simulation workspace. Connect with live audio/video webcam feeds, access curated technical problem lists, receive AI proctor hints, and review real-time gaze compliance tracking.
          </p>
          <div className="flex flex-col gap-3.5">
            <button
              onClick={() => navigate('/subscription')}
              className="w-full py-3.5 btn-gradient text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow hover:scale-[1.01] active:scale-98 transition-transform"
            >
              Upgrade to Pro
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3 border border-themeBorder text-themeTextSecondary hover:text-themeText hover:bg-themeInput rounded-xl text-xs font-bold uppercase transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle Screen Share simulation
  const toggleScreenShare = async () => {
    if (screenSharing) {
      setScreenSharing(false);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setVideoStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setScreenSharing(true);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        screenStream.getVideoTracks()[0].onended = () => {
          setScreenSharing(false);
        };
      } catch (err) {
        console.error('Screen share canceled:', err);
      }
    }
  };

  const handleSaveNotes = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleRequestHint = () => {
    const q = QUESTIONS[currentQuestionIndex];
    requestInterviewHint(q.title + "\n" + q.description);
  };

  const formatTime = (secs) => {
    const minutes = Math.floor(secs / 60).toString().padStart(2, '0');
    const seconds = (secs % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  return (
    <div className="p-8 text-themeText h-full overflow-y-auto custom-scrollbar transition-colors">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Video className="text-themeAccentBlue animate-pulse-glow" size={32} />
            Live Interview Room
          </h1>
          <p className="text-themeTextSecondary text-sm mt-1">
            Simultaneous interactive coding sandbox, candidate verification camera, and real-time AI compliance logging.
          </p>
        </div>

        {/* Live Status indicator */}
        <div className="flex items-center gap-4 glass-panel rounded-2xl px-5 py-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-semibold text-themeText">Live Room</span>
          </div>
          <div className="h-4 w-px bg-themeBorder" />
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-themeTextSecondary">Duration</span>
            <span className="text-sm font-mono font-bold text-themeAccentBlue">{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left 2/3rd Columns: Streams and Interviewer Control Notes */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Dual Feed Video Panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Candidate stream (Webcam or error fallback) */}
            <div className="relative glass-panel rounded-2xl overflow-hidden aspect-video bg-themeBase flex flex-col justify-between border border-themeBorder shadow-lg group">
              <div className="absolute top-3 left-3 z-10 bg-themePanel backdrop-blur border border-themeBorder rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wider text-themeText flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-themeAccentBlue" />
                CANDIDATE (YOU)
              </div>

              {cameraError ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-themeTextSecondary text-xs gap-2">
                  <VideoOff size={32} className="text-themeTextSecondary/40 mb-1" />
                  <span className="max-w-xs">{cameraError}</span>
                </div>
              ) : (
                <video 
                  ref={localVideoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
              )}

              {/* Bottom control overlays */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <div className="flex gap-2 pointer-events-auto">
                  <button 
                    onClick={() => setVideoEnabled(!videoEnabled)}
                    className={`p-2 rounded-xl border backdrop-blur transition ${
                      videoEnabled
                        ? 'bg-themePanel border-themeBorder text-themeText hover:bg-themeInput'
                        : 'bg-red-950/80 border-red-800/20 text-red-400'
                    }`}
                    title={videoEnabled ? "Mute Webcam" : "Unmute Webcam"}
                  >
                    {videoEnabled ? <Video size={16} /> : <VideoOff size={16} />}
                  </button>
                  <button 
                    onClick={() => setAudioEnabled(!audioEnabled)}
                    className={`p-2 rounded-xl border backdrop-blur transition ${
                      audioEnabled
                        ? 'bg-themePanel border-themeBorder text-themeText hover:bg-themeInput'
                        : 'bg-red-950/80 border-red-800/20 text-red-400'
                    }`}
                    title={audioEnabled ? "Mute Mic" : "Unmute Mic"}
                  >
                    {audioEnabled ? <Mic size={16} /> : <MicOff size={16} />}
                  </button>
                  <button 
                    onClick={toggleScreenShare}
                    className={`p-2 rounded-xl border backdrop-blur transition ${
                      screenSharing
                        ? 'bg-blue-600 border-blue-400 text-white'
                        : 'bg-themePanel border-themeBorder text-themeText hover:bg-themeInput'
                    }`}
                    title={screenSharing ? "Stop Sharing Screen" : "Share Screen"}
                  >
                    <ScreenShare size={16} />
                  </button>
                </div>
                <span className="text-[10px] bg-themePanel/80 backdrop-blur px-2 py-0.5 rounded font-mono text-themeTextSecondary">
                  FPS: 30 | 720p
                </span>
              </div>
            </div>

            {/* Remote Interviewer stream (Mock animated UI) */}
            <div className="relative glass-panel rounded-2xl overflow-hidden aspect-video bg-themeBase flex flex-col justify-between border border-themeBorder shadow-lg">
              <div className="absolute top-3 left-3 z-10 bg-themePanel backdrop-blur border border-themeBorder rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wider text-themeText flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                INTERVIEWER (REMOTE)
              </div>

              {/* simulated interviewer graphic */}
              <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-b from-themePanel to-themeBase relative overflow-hidden">
                <div className="absolute inset-0 bg-mesh opacity-20" />
                <div className="w-20 h-20 rounded-full bg-themeInput border-2 border-purple-500/30 flex items-center justify-center text-xl font-bold text-themeTextSecondary shadow-xl relative z-10">
                  JD
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 rounded-full border-2 border-themeBase" />
                </div>
                <span className="text-xs text-themeTextSecondary mt-3 font-semibold relative z-10">John Doe (Lead Architect)</span>
                <span className="text-[10px] text-purple-400 mt-1 relative z-10 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping" />
                  Muted (Reviewing code...)
                </span>
              </div>

              <div className="absolute bottom-3 right-3 bg-themePanel/80 backdrop-blur px-2 py-0.5 rounded font-mono text-[10px] text-themeTextSecondary">
                100ms latency
              </div>
            </div>

          </div>

          {/* Interviewer Notes Notepad */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2 text-themeText">
                <Clipboard size={18} className="text-themeAccentBlue" />
                Interviewer Scorecard &amp; Notes
              </h2>

              {/* Rating Star system */}
              <div className="flex items-center gap-1 bg-themeInput border border-themeBorder px-3 py-1 rounded-xl">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button 
                    key={s} 
                    onClick={() => setRating(s)}
                    className="focus:outline-none"
                  >
                    <Star 
                      size={14} 
                      className={s <= rating ? 'fill-yellow-500 text-yellow-500' : 'text-themeTextSecondary/40'} 
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={interviewNotes}
              onChange={(e) => setInterviewNotes(e.target.value)}
              placeholder="Enter observations, code execution details, algorithmic design feedback, and review scores here..."
              className="w-full h-32 bg-themeInput border border-themeInputBorder rounded-xl p-4 text-sm font-sans text-themeText focus:outline-none focus:border-themeInputFocus mb-4 custom-scrollbar resize-none transition-colors placeholder:text-themeTextSecondary/40"
            />

            <div className="flex justify-between items-center">
              <span className="text-xs text-themeTextSecondary">
                Saved locally to interview workspace context.
              </span>
              <button
                onClick={handleSaveNotes}
                className="py-2.5 px-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-xl text-xs transition duration-200 flex items-center gap-1.5 shadow"
              >
                {saveSuccess ? (
                  <>
                    <CheckCircle size={14} />
                    Notes Saved!
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    Submit Assessment Notes
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

        {/* Right Panel: AI Proctoring log & Coding Questions List */}
        <div className="space-y-6">

          {/* AI Proctoring Log */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2 text-themeText">
                <AlertCircle size={18} className="text-themeAccentBlue" />
                Real-Time AI Proctor
              </h2>
              <div className="flex items-center gap-1 bg-themeInput border border-themeBorder px-2.5 py-0.5 rounded-lg font-mono text-xs text-themeText">
                Compliance:
                <strong className={complianceScore >= 90 ? 'text-themeAccentEmerald' : complianceScore >= 75 ? 'text-yellow-400' : 'text-red-400'}>
                  {complianceScore}%
                </strong>
              </div>
            </div>

            <div className="bg-themeInput border border-themeBorder rounded-xl p-3.5 space-y-2.5 max-h-48 overflow-y-auto custom-scrollbar font-mono text-[10px]">
              {proctorLogs.map((log, index) => (
                <div key={index} className="flex gap-2 items-start leading-relaxed">
                  <span className="text-themeTextSecondary shrink-0 font-bold">[{log.time}]</span>
                  <span className={
                    log.severity === 'high' ? 'text-red-400 font-semibold' :
                    log.severity === 'medium' ? 'text-yellow-400' : 'text-themeTextSecondary'
                  }>
                    {log.message}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Coding Interview Questions list */}
          <div className="glass-card p-6 flex flex-col flex-1">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-themeText">
              <HelpCircle size={18} className="text-themeAccentBlue" />
              Coding Problem List
            </h2>

            {/* Questions Tab selectors */}
            <div className="flex flex-col gap-2 mb-4">
              {QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    currentQuestionIndex === idx
                      ? 'bg-themeAccentBlue/10 border-themeAccentBlue/40 text-themeAccentBlue font-semibold'
                      : 'border-themeBorder bg-themeInput text-themeTextSecondary hover:bg-themeAccentBlue/5 hover:text-themeText'
                  }`}
                >
                  {q.title}
                </button>
              ))}
            </div>

            {/* Selected Question Details */}
            <div className="p-4 bg-themeInput border border-themeBorder rounded-2xl space-y-3 flex-1">
              <h3 className="text-xs font-bold text-themeText">
                {QUESTIONS[currentQuestionIndex].title.split('.')[1]}
              </h3>
              <p className="text-[11px] text-themeTextSecondary leading-relaxed">
                {QUESTIONS[currentQuestionIndex].description}
              </p>
              <div className="flex justify-between items-center text-[10px] text-themeTextSecondary pt-2 border-t border-themeBorder">
                <span>Complexity constraint:</span>
                <span className="font-semibold text-themeText">{QUESTIONS[currentQuestionIndex].constraints}</span>
              </div>
            </div>

            {/* AI Hint Integration */}
            <div className="mt-5 space-y-3">
              <button
                onClick={handleRequestHint}
                disabled={isLoadingHint}
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold rounded-xl text-xs transition duration-200 flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
              >
                {isLoadingHint ? (
                  <>
                    <RefreshCw className="animate-spin" size={12} />
                    Consulting AI Bot...
                  </>
                ) : (
                  <>
                    <Sparkles size={12} />
                    Request AI Conceptual Hint
                  </>
                )}
              </button>

              {hintText && (
                <div className="p-4 bg-purple-950/20 border border-purple-800/30 text-purple-300 rounded-2xl text-[11px] leading-relaxed relative">
                  <div className="absolute top-2 right-2 text-[9px] text-purple-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Sparkles size={10} />
                    AI Bot Hint
                  </div>
                  <p className="mt-1">{hintText}</p>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Interview;

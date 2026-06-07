import React, { useState, useMemo } from 'react';
import { useAetherStore } from '../store/useAetherStore';
import { 
  User, Palette, Settings, Code, Cpu, 
  CheckCircle2, AlertTriangle, Save, Loader2
} from 'lucide-react';

const SettingsPage = () => {
  const {
    theme,
    fontSize,
    wordWrap,
    minimap,
    lineNumbers,
    autoSave,
    updateSetting
  } = useAetherStore();

  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');

  // Read the logged-in user from localStorage
  const user = useMemo(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);

  const username = user?.username || 'User';
  const userEmail = user?.email || '';
  const userInitials = username
    .split(/[_\s-]+/)
    .map(part => part[0]?.toUpperCase() || '')
    .slice(0, 2)
    .join('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    setIsChangingPassword(true);
    setPasswordError('');
    setPasswordSuccess(false);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to change password');
      }

      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err) {
      setPasswordError(err.message);
      setTimeout(() => setPasswordError(''), 4000);
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="p-8 text-themeText h-full overflow-y-auto custom-scrollbar transition-colors">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Settings className="text-themeAccentBlue animate-spin-slow" size={32} style={{ animationDuration: '8s' }} />
          Workspace Settings
        </h1>
        <p className="text-themeTextSecondary text-sm mt-1">
          Customize editor options, model configurations, compliance parameters, and security keys.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Theme and Editor Preferences */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Theme visual selector card */}
          <div className="glass-card p-6 border border-themeBorder">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Palette className="text-themeAccentBlue" size={18} />
              Theme Mode
            </h2>
            <p className="text-xs text-themeTextSecondary mb-4">
              Select the interface skin. Dark Mode leverages high contrast meshes; Light Mode uses clean gradients.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Dark Theme Selection Card */}
              <div 
                onClick={() => updateSetting('theme', 'Dark')}
                className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between h-32 relative overflow-hidden group ${
                  theme === 'Dark' 
                    ? 'border-themeAccentBlue bg-themeAccentBlue/10 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                    : 'border-themeBorder bg-themeInput/40 hover:bg-themeInput/60 hover:border-themeBorder'
                }`}
              >
                {/* Simulated visual thumbnail */}
                <div className="absolute inset-0 bg-mesh opacity-20 pointer-events-none" />
                <div className="flex justify-between items-start z-10">
                  <span className="text-sm font-bold text-slate-100">Deep Space (Dark)</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    theme === 'Dark' ? 'border-themeAccentBlue bg-themeAccentBlue' : 'border-themeTextSecondary/40'
                  }`}>
                    {theme === 'Dark' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </div>
                <div className="flex gap-1.5 z-10">
                  <div className="w-6 h-6 rounded bg-slate-950 border border-white/5" />
                  <div className="w-6 h-6 rounded bg-[#0f172a] border border-white/5" />
                  <div className="w-6 h-6 rounded bg-blue-600/20 border border-blue-500/30" />
                </div>
              </div>

              {/* Light Theme Selection Card */}
              <div 
                onClick={() => updateSetting('theme', 'Light')}
                className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between h-32 relative overflow-hidden group ${
                  theme === 'Light' 
                    ? 'border-themeAccentBlue bg-themeAccentBlue/10 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                    : 'border-themeBorder bg-themeInput/40 hover:bg-themeInput/60 hover:border-themeBorder'
                }`}
              >
                <div className="absolute inset-0 bg-white/20 pointer-events-none" />
                <div className="flex justify-between items-start z-10">
                  <span className="text-sm font-bold text-slate-900">Alabaster (Light)</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    theme === 'Light' ? 'border-themeAccentBlue bg-themeAccentBlue' : 'border-themeTextSecondary/40'
                  }`}>
                    {theme === 'Light' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </div>
                <div className="flex gap-1.5 z-10">
                  <div className="w-6 h-6 rounded bg-white border border-slate-200" />
                  <div className="w-6 h-6 rounded bg-slate-100 border border-slate-200" />
                  <div className="w-6 h-6 rounded bg-blue-50 border border-blue-200" />
                </div>
              </div>
            </div>
          </div>

          {/* Editor Preferences Configuration card */}
          <div className="glass-card p-6 border border-themeBorder">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Code className="text-themeAccentBlue" size={18} />
              Editor Configuration
            </h2>

            <div className="space-y-4">
              
              {/* Font size picker */}
              <div className="flex justify-between items-center py-2.5 border-b border-themeBorder">
                <div>
                  <span className="text-sm font-semibold text-themeText">Editor Font Size</span>
                  <p className="text-[11px] text-themeTextSecondary">Increase or decrease code text scaling</p>
                </div>
                <div className="flex gap-1 bg-themeInput p-1.5 rounded-xl border border-themeBorder">
                  {[12, 14, 16, 18, 20].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => updateSetting('fontSize', sz)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition font-semibold ${
                        fontSize === sz
                          ? 'bg-themeAccentBlue text-white shadow-md'
                          : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/10'
                      }`}
                    >
                      {sz}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Word wrap preference */}
              <div className="flex justify-between items-center py-2.5 border-b border-themeBorder">
                <div>
                  <span className="text-sm font-semibold text-themeText">Word Wrap</span>
                  <p className="text-[11px] text-themeTextSecondary">Wrap long line text overflow within editor boundaries</p>
                </div>
                <button
                  onClick={() => updateSetting('wordWrap', wordWrap === 'on' ? 'off' : 'on')}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    wordWrap === 'on' ? 'bg-themeAccentBlue' : 'bg-themeInputBorder'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    wordWrap === 'on' ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Minimap toggle */}
              <div className="flex justify-between items-center py-2.5 border-b border-themeBorder">
                <div>
                  <span className="text-sm font-semibold text-themeText">Mini-map Outline</span>
                  <p className="text-[11px] text-themeTextSecondary">Show visual mini timeline of code on the right panel</p>
                </div>
                <button
                  onClick={() => updateSetting('minimap', !minimap)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    minimap ? 'bg-themeAccentBlue' : 'bg-themeInputBorder'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    minimap ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Line numbers toggle */}
              <div className="flex justify-between items-center py-2.5 border-b border-themeBorder">
                <div>
                  <span className="text-sm font-semibold text-themeText">Line Numbers</span>
                  <p className="text-[11px] text-themeTextSecondary">Display side line index list in code workspace</p>
                </div>
                <button
                  onClick={() => updateSetting('lineNumbers', lineNumbers === 'on' ? 'off' : 'on')}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    lineNumbers === 'on' ? 'bg-themeAccentBlue' : 'bg-themeInputBorder'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    lineNumbers === 'on' ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Auto Save Toggle */}
              <div className="flex justify-between items-center py-2.5">
                <div>
                  <span className="text-sm font-semibold text-themeText">Auto Save changes</span>
                  <p className="text-[11px] text-themeTextSecondary">Save project files periodically automatically</p>
                </div>
                <button
                  onClick={() => updateSetting('autoSave', !autoSave)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    autoSave ? 'bg-themeAccentBlue' : 'bg-themeInputBorder'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    autoSave ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

            </div>
          </div>

        </div>

        {/* Right Column: AI Model Integrations & Account Credentials */}
        <div className="space-y-6">
          
          {/* AI Model Settings */}
          <div className="glass-card p-6 border border-themeBorder">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Cpu className="text-themeAccentBlue" size={18} />
              AI Model & Service
            </h2>

            <div className="space-y-4">
              
              {/* Selector */}
              <div>
                <label className="text-xs text-themeTextSecondary block mb-2 font-medium">Active Code Generation Model</label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full bg-themeInput border border-themeInputBorder rounded-xl p-3 text-xs focus:outline-none focus:border-themeAccentBlue text-themeText"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended)</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash (Legacy)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro (Workspace Premium)</option>
                </select>
              </div>

              {/* API Key box status */}
              <div className="p-4 bg-themeAccentEmerald/10 border border-themeAccentEmerald/20 rounded-2xl flex gap-3 text-xs text-themeAccentEmerald">
                <CheckCircle2 size={18} className="shrink-0 text-themeAccentEmerald" />
                <div>
                  <strong className="block mb-0.5 font-bold">Google Studio API Key Configured</strong>
                  Cloud IDE is actively linked with Gemini developer endpoint APIs using environment keys.
                </div>
              </div>
            </div>
          </div>

          {/* Account credentials section */}
          <div className="glass-card p-6 border border-themeBorder">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <User className="text-themeAccentBlue" size={18} />
              Developer Profile
            </h2>

            <div className="space-y-4">
              
              {/* Profile card - showing actual user data */}
              <div className="flex items-center gap-3 p-3 bg-themeInput border border-themeBorder rounded-2xl">
                <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-sm text-white">
                  {userInitials || 'U'}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-themeText">{username}</h4>
                  {userEmail && <span className="text-[10px] text-themeTextSecondary">{userEmail}</span>}
                </div>
              </div>

              {/* Password update form */}
              <form onSubmit={handlePasswordChange} className="space-y-3 pt-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-themeTextSecondary uppercase tracking-wider block font-bold">Change Password</label>
                  <input
                    type="password"
                    placeholder="Current Password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-themeInput border border-themeInputBorder rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-themeAccentBlue text-themeText"
                  />
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-themeInput border border-themeInputBorder rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-themeAccentBlue text-themeText"
                  />
                </div>

                {/* Error message */}
                {passwordError && (
                  <p className="text-rose-400 text-xs text-center bg-rose-500/10 p-2 rounded-xl border border-rose-500/20">
                    {passwordError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!currentPassword || !newPassword || isChangingPassword}
                  className="w-full py-2.5 btn-glass hover:bg-themeAccentBlue/10 text-themeText text-xs font-bold rounded-xl border border-themeBorder transition disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-1.5 hover:scale-[1.01]"
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      Updating...
                    </>
                  ) : passwordSuccess ? (
                    <>
                      <CheckCircle2 size={12} className="text-themeAccentEmerald" />
                      Password Updated!
                    </>
                  ) : (
                    <>
                      <Save size={12} />
                      Save Account Changes
                    </>
                  )}
                </button>
              </form>

              {/* Danger Zone button */}
              <div className="pt-4 border-t border-themeBorder">
                <button className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl text-xs font-bold transition text-rose-500 flex items-center justify-center gap-1 hover:scale-[1.01]">
                  <AlertTriangle size={12} />
                  Delete Workspace Account
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default SettingsPage;


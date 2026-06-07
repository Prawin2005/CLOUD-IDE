import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Code2, Trophy,
  LogOut, Settings, CreditCard, Terminal, ShieldCheck, Video
} from 'lucide-react';
import { useAccess } from '../hooks/useAccess';

const Sidebar = () => {
  const { isPro } = useAccess();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Code2, label: 'Editor', path: '/editor' },
    { icon: Trophy, label: 'Contests', path: '/contests' },
    { icon: ShieldCheck, label: 'Plagiarism', path: '/plagiarism' },
    { icon: Video, label: 'Interview', path: '/interview' },
    { icon: CreditCard, label: 'Subscription', path: '/subscription' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <aside className="relative z-50 flex flex-col h-screen transition-all duration-300 glass-panel border-r border-themeBorder w-16 hover:w-64 group">
      {/* Brand Logo Area */}
      <div className="flex items-center gap-3 px-4 py-6 overflow-hidden">
        <div className="flex items-center justify-center p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shrink-0 shadow-lg shadow-indigo-500/20">
          <Terminal size={24} className="text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          CloudIDE
        </span>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-4 space-y-2 overflow-x-hidden custom-scrollbar overflow-y-auto">
        {menuItems.map((item) => {
          const isInterviewLocked = item.label === 'Interview' && !isPro;

          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 group/item relative ${
                  isActive 
                    ? 'bg-themeAccentBlue/10 text-themeAccentBlue shadow-[inset_0_0_10px_rgba(59,130,246,0.08)]' 
                    : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/5'
                }`
              }
            >
              <item.icon size={20} className="shrink-0 transition-transform duration-200 group-hover/item:scale-110" />
              <span className="text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {item.label}
              </span>
              
              {isInterviewLocked && (
                <span className="absolute right-4 text-[9px] font-bold px-1.5 py-0.5 rounded bg-themeAccentBlue/10 border border-themeAccentBlue/25 text-themeAccentBlue opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-0.5">
                  PRO 🔒
                </span>
              )}

              {/* Active Indicator Pin */}
              <div className="absolute right-0 w-1 h-5 bg-themeAccentBlue rounded-l-full scale-y-0 opacity-0 transition-all duration-200 group-[.active]:scale-y-100 group-[.active]:opacity-100" />
            </NavLink>
          );
        })}
      </nav>
      
      {/* Footer Actions */}
      <div className="px-3 py-6 mt-auto border-t border-themeBorder space-y-2">

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200 ${
              isActive 
                ? 'bg-themeAccentBlue/10 text-themeAccentBlue' 
                : 'text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/5'
            }`
          }
        >
          <Settings size={20} className="shrink-0" />
          <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Settings
          </span>
        </NavLink>

        <button
          onClick={handleLogout}
          className="flex items-center w-full gap-4 px-3 py-3 rounded-xl text-themeTextSecondary hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut size={20} className="shrink-0" />
          <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

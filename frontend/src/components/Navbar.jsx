import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiMenu, FiX, FiMoon, FiSun, FiUser, FiSettings, FiMessageCircle } from 'react-icons/fi';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { label: 'Dashboard', to: '/', icon: <FiMessageCircle /> },
  { label: 'Chat', to: '/chat', icon: <FiMessageCircle /> },
  { label: 'Profile', to: '/profile', icon: <FiUser /> },
  { label: 'Settings', to: '/settings', icon: <FiSettings /> }
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, handleLogout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-cyan-500 text-white shadow-soft">
            AI
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Chartbox</p>
            <h1 className="text-xl font-semibold text-slate-950 dark:text-white">AI Chatbot Hub</h1>
          </div>
        </div>

        <nav className="hidden items-center gap-3 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`rounded-2xl px-4 py-2 transition ${location.pathname === item.to ? 'bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
            >
              <span className="mr-2 inline-flex align-middle">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>

        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
            {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
          {user ? (
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              <span>{user.name}</span>
              <button onClick={handleLogout} className="rounded-full bg-red-500 px-3 py-1 text-white transition hover:bg-red-600">Logout</button>
            </div>
          ) : null}
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-slate-200/80 bg-white/95 p-4 dark:border-slate-700/80 dark:bg-slate-900/95 lg:hidden">
          <div className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-2xl px-4 py-3 transition ${location.pathname === item.to ? 'bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
              >
                <span className="mr-2 inline-flex align-middle">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;

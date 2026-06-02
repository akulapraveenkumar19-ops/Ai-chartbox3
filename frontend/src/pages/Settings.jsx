import { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { motion } from 'framer-motion';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const [voiceSupported, setVoiceSupported] = useState(false);

  useEffect(() => {
    setVoiceSupported(Boolean(window.speechSynthesis));
  }, []);

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-8 pb-12">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-500">Settings</p>
          <h2 className="text-3xl font-semibold">Interface preferences</h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Control your dashboard theme, voice assistant status, and experience settings.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-950">
            <h3 className="text-xl font-semibold">Theme mode</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Toggle between light and dark mode for the chatbot interface.</p>
            <button onClick={toggleTheme} className="mt-5 inline-flex rounded-3xl bg-cyan-600 px-5 py-3 text-white transition hover:bg-cyan-700">
              Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
            </button>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-950">
            <h3 className="text-xl font-semibold">Voice assistant</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {voiceSupported ? 'Voice output is available in your browser.' : 'Voice output is not supported in this browser.'}
            </p>
            <div className="mt-5 rounded-3xl border border-dashed border-slate-300 p-4 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200">
              Use the chat page controls to enable speech output and quick voice input.
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Settings;

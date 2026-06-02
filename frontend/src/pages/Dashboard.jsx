import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await axiosClient.get('/chat/history');
        setHistory(data.chats || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-8 pb-12">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-500">Overview</p>
            <h2 className="text-3xl font-semibold">Your AI Chat Hub</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Manage conversations, review previous chats, and explore AI responses with a modern dashboard.</p>
          </div>
          <Link to="/chat" className="inline-flex items-center justify-center rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400">
            Start a new conversation
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Chats</p>
          <p className="mt-4 text-4xl font-semibold text-slate-950 dark:text-white">{history.length}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Saved conversations in your workspace.</p>
        </div>
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Recent session</p>
          <p className="mt-4 text-4xl font-semibold text-slate-950 dark:text-white">{history[0]?.title || 'No chats yet'}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tap into your latest AI interaction.</p>
        </div>
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Quick access</p>
          <p className="mt-4 text-4xl font-semibold text-slate-950 dark:text-white">{history.length ? 'Ready' : 'Awaiting'}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Use the chat page to continue learning and building.</p>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-semibold">Recent conversations</h3>
          <Link to="/chat" className="text-sm font-semibold text-cyan-600 hover:text-cyan-500">Go to chat</Link>
        </div>
        {loading ? (
          <LoadingSpinner message="Fetching your chat history..." />
        ) : history.length ? (
          <div className="space-y-4">
            {history.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Updated {new Date(item.updated_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">No chats yet. Start a conversation from the chat page to save your first session.</p>
        )}
      </div>
    </motion.section>
  );
};

export default Dashboard;

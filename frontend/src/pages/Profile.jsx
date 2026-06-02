import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const { user, handleLogout } = useAuth();
  const [form, setForm] = useState({ name: '', email: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await axiosClient.get('/user/profile');
        setForm({ name: data.user.name, email: data.user.email });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess('');
    setError('');
    try {
      const { data } = await axiosClient.put('/user/profile', form);
      setSuccess(data.message || 'Profile updated successfully');
      localStorage.setItem('chatbot_user', JSON.stringify(data.user));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    }
  };

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-8 pb-12">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-500">Your profile</p>
          <h2 className="text-3xl font-semibold">Account details</h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Update your name, email, and review login information.</p>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading profile..." />
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-6">
            {success ? <div className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-200">{success}</div> : null}
            {error ? <div className="rounded-3xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/20 dark:text-red-200">{error}</div> : null}

            <label className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Name</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" className="rounded-3xl bg-cyan-600 px-6 py-3 text-white transition hover:bg-cyan-700">Save changes</button>
              <button type="button" onClick={handleLogout} className="rounded-3xl border border-slate-200 px-6 py-3 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                Logout
              </button>
            </div>
          </form>
        )}
      </div>
    </motion.section>
  );
};

export default Profile;

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiCopy } from 'react-icons/fi';

const MessageBubble = ({ message, role }) => {
  const isAssistant = role === 'assistant';

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`group mb-4 rounded-3xl border px-5 py-4 shadow-soft ${isAssistant ? 'border-cyan-200 bg-cyan-50 text-slate-900 dark:border-cyan-400/30 dark:bg-slate-900' : 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-950'}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
        <span>{isAssistant ? 'AI Assistant' : 'You'}</span>
        <button onClick={copyToClipboard} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
          <FiCopy /> Copy
        </button>
      </div>
      <div className="prose prose-slate max-w-none break-words text-sm dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message}</ReactMarkdown>
      </div>
    </motion.div>
  );
};

export default MessageBubble;

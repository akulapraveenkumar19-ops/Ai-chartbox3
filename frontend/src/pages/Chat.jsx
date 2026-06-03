import { useEffect, useRef, useState } from 'react';
import axiosClient from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';
import MessageBubble from '../components/MessageBubble';
import { motion } from 'framer-motion';
import { FiMic, FiSend, FiTrash2, FiPlus, FiTrash, FiRefreshCw } from 'react-icons/fi';

const Chat = () => {
  const [history, setHistory] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/chat/history');
      setHistory(data.chats || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join('');
      setDraft((prev) => `${prev} ${transcript}`.trim());
      setListening(false);
    };

    recognitionRef.current.onend = () => {
      setListening(false);
    };
  }, []);

  const loadChat = async (chat) => {
    setSelectedChat(chat);
    setLoading(true);
    try {
      const { data } = await axiosClient.get(`/chat/${chat.id}`);
      let parsed = [];
      if (typeof data.chat.messages === 'string') {
        try {
          parsed = JSON.parse(data.chat.messages || '[]');
        } catch (parseError) {
          console.warn('Failed to parse saved chat messages:', parseError.message);
          parsed = [];
        }
      } else if (Array.isArray(data.chat.messages)) {
        parsed = data.chat.messages;
      }
      setMessages(parsed);
    } catch (error) {
      console.error(error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const createNewChat = () => {
    setSelectedChat(null);
    setMessages([]);
    setDraft('');
  };

  const sendChat = async (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setSending(true);

    const payload = { message: draft.trim(), chatId: selectedChat?.id || undefined, title: selectedChat?.title || draft.trim().slice(0, 40) };
    const userMessage = { role: 'user', content: draft.trim(), createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMessage]);
    setDraft('');

    try {
      const { data } = await axiosClient.post('/chat/send', payload);
      setSelectedChat((prev) => ({ ...prev, id: data.chatId, title: prev?.title || payload.title }));
      const assistantMessage = { role: 'assistant', content: data.message, createdAt: new Date().toISOString() };
      setMessages((prev) => [...prev, assistantMessage]);
      if (voiceEnabled) speakText(data.message);
      fetchHistory();
    } catch (error) {
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    setListening(true);
    recognitionRef.current.start();
  };

  const deleteChat = async (chatId) => {
    if (!confirm('Are you sure you want to delete this chat?')) return;
    try {
      await axiosClient.delete(`/chat/${chatId}`);
      if (selectedChat?.id === chatId) createNewChat();
      fetchHistory();
    } catch (error) {
      console.error(error);
    }
  };

  const clearAllChats = async () => {
    if (!confirm('Clear all chat sessions? This cannot be undone.')) return;
    await Promise.all(history.map((item) => axiosClient.delete(`/chat/${item.id}`)));
    createNewChat();
    fetchHistory();
  };

  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <aside className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-500">Your chats</p>
            <h3 className="text-xl font-semibold">Conversation history</h3>
          </div>
          <button onClick={createNewChat} className="inline-flex h-11 items-center justify-center rounded-3xl bg-cyan-600 px-4 text-white transition hover:bg-cyan-700">
            <FiPlus />
          </button>
        </div>

        <div className="space-y-3">
          {history.length ? (
            history.map((chat) => (
              <div
                key={chat.id}
                role="button"
                tabIndex={0}
                onClick={() => loadChat(chat)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') loadChat(chat); }}
                className={`relative w-full rounded-3xl border px-4 py-4 text-left transition ${selectedChat?.id === chat.id ? 'border-cyan-500 bg-cyan-50 text-slate-900 dark:border-cyan-400 dark:bg-slate-950' : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-slate-600'}`}
              >
                <span className="block text-sm font-semibold">{chat.title}</span>
                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">Updated {new Date(chat.updated_at).toLocaleDateString()}</span>
                <button type="button" onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }} className="absolute right-4 top-4 text-slate-400 transition hover:text-red-500">
                  <FiTrash2 />
                </button>
              </div>
            ))
          ) : (
            <p className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
              No chat history yet. Start a new conversation to save AI sessions here.
            </p>
          )}
        </div>

        {history.length ? (
          <button onClick={clearAllChats} className="mt-5 w-full rounded-3xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-700 dark:bg-red-950/20 dark:text-red-200">
            <FiTrash className="mr-2 inline-block" /> Clear all chats
          </button>
        ) : null}
      </aside>

      <main className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-500">Live chat</p>
            <h2 className="text-2xl font-semibold">{selectedChat?.title || 'New conversation'}</h2>
          </div>
          <div className="flex flex-col items-end gap-3 sm:flex-row sm:items-center">
            <button onClick={() => setVoiceEnabled((prev) => !prev)} className={`inline-flex items-center gap-2 rounded-3xl px-4 py-3 text-sm transition ${voiceEnabled ? 'bg-cyan-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'}`}>
              <FiMic /> {voiceEnabled ? 'Voice Output On' : 'Voice Output Off'}
            </button>
            <button onClick={toggleVoiceInput} className={`inline-flex items-center gap-2 rounded-3xl px-4 py-3 text-sm transition ${listening ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'}`}>
              <FiMic /> {listening ? 'Listening...' : 'Voice Input'}
            </button>
          </div>
        </div>

        <div className="min-h-[420px] rounded-[2rem] border border-slate-200 bg-slate-50 p-5 shadow-inner dark:border-slate-700 dark:bg-slate-950">
          {loading ? (
            <LoadingSpinner message="Loading conversation..." />
          ) : (
            <div className="space-y-4">
              {messages.length ? messages.map((message, index) => (
                <MessageBubble key={`${message.role}-${index}-${message.createdAt}`} role={message.role} message={message.content} />
              )) : (
                <div className="grid h-80 place-items-center text-center text-slate-500 dark:text-slate-400">
                  <div>
                    <p className="text-lg font-semibold">Start a new chat.</p>
                    <p className="mt-2 max-w-md text-sm">Use the sidebar to continue a previous session or type a message to ask the AI anything.</p>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendChat} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) sendChat(e); }}
            placeholder="Ask your AI assistant a question..."
            className="min-h-[80px] flex-1 rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button type="submit" disabled={sending || !draft.trim()} className="inline-flex h-14 items-center justify-center rounded-3xl bg-cyan-600 px-6 text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-70">
            {sending ? 'Sending...' : <><FiSend className="mr-2" /> Send</>}
          </button>
        </form>
      </main>
    </motion.section>
  );
};

export default Chat;

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white/90 p-8 text-center shadow-soft dark:border-slate-700 dark:bg-slate-900/90">
      <div className="h-14 w-14 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent" />
      <p className="text-sm text-slate-500 dark:text-slate-300">{message}</p>
    </div>
  );
};

export default LoadingSpinner;

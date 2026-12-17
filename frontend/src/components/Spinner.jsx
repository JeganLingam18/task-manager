// Loading indicator (UI requirement: "loading indicators while fetching")
export default function Spinner({ fullPage = false, label = 'Loading...' }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-slate-500">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (fullPage) {
    return <div className="flex min-h-screen items-center justify-center">{spinner}</div>;
  }
  return spinner;
}
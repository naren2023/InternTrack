import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ fullPage = false, label = 'Loading...' }) {
  if (fullPage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-16">
      <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

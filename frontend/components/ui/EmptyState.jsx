export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center p-8 sm:p-14 text-center">
      {Icon && <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50"><Icon className="h-5 w-5 text-primary" /></span>}
      <p className="mt-4 font-display text-lg font-semibold text-slate-900">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

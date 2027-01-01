export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 grow basis-60">
        <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.03em] text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-slate-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

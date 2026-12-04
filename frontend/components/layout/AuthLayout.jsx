import Logo from "./Logo";

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-ink p-14 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 top-16 h-[220px] w-[220px] rounded-full bg-white/[0.04]" />
        <div className="pointer-events-none absolute -bottom-40 -right-16 h-[380px] w-[380px] rounded-full bg-primary/[0.08]" />
        <div />
        <div className="relative max-w-xl">
          <h1 className="font-display text-[56px] font-bold leading-[1.05] tracking-[-0.03em]">
            Onboard. Verify. <span className="text-primary">Drive.</span>
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-white/70">
            Every Route39 driver, from documents to vehicle assignment, onboarded in one place across Tirupur, Coimbatore, Chennai and Bangalore.
          </p>
        </div>
        <div className="relative text-[14px] text-white/50">© 2026 Route39</div>
      </aside>
      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 lg:hidden"><Logo /></div>
          {children}
        </div>
      </main>
    </div>
  );
}

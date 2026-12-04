import { Suspense } from "react";
import DriversView from "@/components/drivers/DriversView";

export default function DriversPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" />}>
      <DriversView />
    </Suspense>
  );
}

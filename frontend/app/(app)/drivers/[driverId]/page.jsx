import { Suspense } from "react";
import DriverDetailView from "@/components/drivers/DriverDetailView";

export default function DriverDetailPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-100" />}>
      <DriverDetailView />
    </Suspense>
  );
}

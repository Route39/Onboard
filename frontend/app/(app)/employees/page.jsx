import { Suspense } from "react";
import EmployeesView from "@/components/employees/EmployeesView";

export default function EmployeesPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" />}>
      <EmployeesView />
    </Suspense>
  );
}

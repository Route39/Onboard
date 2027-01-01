import { Suspense } from "react";
import AuditDetailView from "@/components/audits/AuditDetailView";

export default function AuditDetailPage() {
  return <Suspense fallback={null}><AuditDetailView /></Suspense>;
}

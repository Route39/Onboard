import { Suspense } from "react";
import AppShell from "@/components/vehicle-app/AppShell";

export const instant = false;

export default function AppMainLayout({ children }) {
  return <Suspense fallback={null}><AppShell>{children}</AppShell></Suspense>;
}

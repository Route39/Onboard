import { Suspense } from "react";
import Shell from "@/components/layout/Shell";

// Admin pages are login-protected and load data in the browser,
// so skip Next.js instant-navigation prerender validation.
export const instant = false;

export default function AppLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

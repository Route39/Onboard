import { redirect } from "next/navigation";

// Old address, kept so saved links still open
export default function Page() {
  redirect("/audit/daily-reports");
}

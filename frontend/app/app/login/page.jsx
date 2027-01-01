import { redirect } from "next/navigation";

// The audit app has no login, so this page is not used any more
export default function Page() {
  redirect("/app");
}

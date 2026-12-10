import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSessionValid } from "@/lib/auth";
import Dashboard from "@/components/Dashboard";
export default async function Home() {
  const c = await cookies();
  if (!isSessionValid(c.get(process.env.DRIVE_SESSION_COOKIE || "pv_drive_session")?.value)) redirect("/login");
  return <Dashboard />;
}

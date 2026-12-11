import { DashboardShell } from "@/components/DashboardShell";
import type { DemoSession } from "@/lib/types";
import sessionsJson from "@/data/sessions.json";

const sessions = sessionsJson as DemoSession[];

export default function Home() {
  return <DashboardShell sessions={sessions} />;
}

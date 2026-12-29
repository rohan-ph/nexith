import { PortalShell } from "@/components/PortalShell";
import { StudentDashboard } from "@/components/StudentDashboard";

export default function HomePage() {
  return (
    <PortalShell>
      <StudentDashboard />
    </PortalShell>
  );
}

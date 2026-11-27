import { TeamShell } from "@/src/features/team/components/team-shell";

export const metadata = {
  title: "Team | Odoline",
  description:
    "Manage showroom staff profiles, attendance, roles, and department assignments.",
};

export default function TeamPage() {
  return <TeamShell />;
}

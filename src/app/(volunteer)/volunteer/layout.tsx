import type { Metadata } from "next";
import DashboardShell from "@/components/layout/DashboardShell";

export const metadata: Metadata = {
  title: "LifeDrop - Volunteer Dashboard",
  description: "Volunteer Dashboard",
};

export default function VolunteerLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
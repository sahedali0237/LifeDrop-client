import DashboardShell from "@/components/layout/DashboardShell";

export default function DonationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}

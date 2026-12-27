"use client";

import { ClipboardList, LayoutDashboard, Recycle, User } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";

const LINKS = [
  { label: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
  { label: "Assigned Requests", href: "/operator/requests", icon: ClipboardList },
  { label: "Recycling", href: "/operator/recycling", icon: Recycle },
  { label: "Profile", href: "/profile", icon: User },
];

export default function OperatorLayout({ children }) {
  return (
    <DashboardShell roles={["operator"]} title="Operator Dashboard" links={LINKS}>
      {children}
    </DashboardShell>
  );
}

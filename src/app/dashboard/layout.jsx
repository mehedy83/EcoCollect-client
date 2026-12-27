"use client";

import {
  ClipboardList, CreditCard, LayoutDashboard, PlusCircle, User,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";

const LINKS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Request Pickup", href: "/dashboard/request-pickup", icon: PlusCircle },
  { label: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
  { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

export default function CustomerLayout({ children }) {
  return (
    <DashboardShell roles={["customer"]} title="Customer Dashboard" links={LINKS}>
      {children}
    </DashboardShell>
  );
}

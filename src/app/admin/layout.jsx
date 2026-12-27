"use client";

import {
  ClipboardList, CreditCard, Factory, LayoutDashboard,
  MapPin, Recycle, User, Users,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";

const LINKS = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Waste Categories", href: "/admin/categories", icon: Recycle },
  { label: "Operators", href: "/admin/operators", icon: Users },
  { label: "Service Areas", href: "/admin/areas", icon: MapPin },
  { label: "Recycling Centers", href: "/admin/recycling-centers", icon: Factory },
  { label: "Collection Requests", href: "/admin/requests", icon: ClipboardList },
  { label: "Transactions", href: "/admin/transactions", icon: CreditCard },
  { label: "Profile", href: "/profile", icon: User },
];

export default function AdminLayout({ children }) {
  return (
    <DashboardShell roles={["admin"]} title="Admin Dashboard" links={LINKS}>
      {children}
    </DashboardShell>
  );
}

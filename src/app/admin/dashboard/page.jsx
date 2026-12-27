"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CalendarClock, CheckCircle2, ClipboardList, Clock, Recycle,
  Trash2, Users, Wallet, Wrench,
} from "lucide-react";
import { PageHeading, StatCard } from "@/components/Bits";
import { BarChartCard, LineChartCard, PieChartCard } from "@/components/Charts";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { chartSeries, formatKg, formatMoney, pick, pickStats } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.getAdminDashboard()
      .then((res) => setStats(pickStats(res)))
      .catch((err) => {
        toast.error(err.message);
        setStats({});
      });
  }, []);

  if (!stats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  const cards = [
    [Users, "Total Customers", pick(stats, ["totalCustomers", "customers"])],
    [Wrench, "Total Operators", pick(stats, ["totalOperators", "operators"])],
    [ClipboardList, "Total Collection Requests", pick(stats, ["totalRequests", "totalCollectionRequests", "requests"])],
    [Clock, "Pending Requests", pick(stats, ["pendingRequests", "pending"])],
    [CalendarClock, "Scheduled Pickups", pick(stats, ["scheduledPickups", "scheduled"])],
    [CheckCircle2, "Completed Requests", pick(stats, ["completedRequests", "completed"])],
    [Trash2, "Total Waste Collected", formatKg(pick(stats, ["totalWasteCollected", "totalCollectedWeight", "totalWeight"]))],
    [Recycle, "Total Recycled Waste", formatKg(pick(stats, ["totalRecycledWaste", "totalRecycled", "recycledWeight"]))],
    [Wallet, "Total Revenue", formatMoney(pick(stats, ["totalRevenue", "revenue", "totalPaid"]))],
  ];

  const monthlyRequests = chartSeries(
    stats, ["monthlyRequests", "monthlyCollectionRequests", "requestsByMonth"],
    ["value", "count", "requests", "total"]
  );
  const monthlyRevenue = chartSeries(
    stats, ["monthlyRevenue", "revenueByMonth"],
    ["value", "revenue", "amount", "total"]
  );
  const categoryData = chartSeries(
    stats, ["categoryDistribution", "wasteCategoryDistribution", "collectedByCategory", "byCategory"],
    ["value", "weight", "kg", "totalWeight", "count", "total"]
  );
  const recycledData = chartSeries(
    stats, ["recycledVsNonRecycled", "recyclingSplit", "recycledSplit"],
    ["value", "weight", "kg", "total"]
  );
  const statusData = chartSeries(
    stats, ["statusDistribution", "requestStatusDistribution", "byStatus"],
    ["value", "count", "total"]
  );

  return (
    <div>
      <PageHeading
        title="Admin Overview"
        subtitle="Platform-wide customers, operators, collections, recycling and revenue."
      />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([Icon, label, value], i) => (
          <StatCard key={label} icon={Icon} label={label} value={value} index={i} />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <BarChartCard title="Monthly Collection Requests" data={monthlyRequests} />
        <LineChartCard title="Monthly Revenue (৳)" data={monthlyRevenue} color="#65a30d" />
        <PieChartCard title="Waste Category Distribution" data={categoryData} />
        <PieChartCard title="Recycled vs Non-Recycled Waste" data={recycledData} />
        <div className="lg:col-span-2">
          <BarChartCard title="Collection Request Status Distribution" data={statusData} color="#0ea5e9" />
        </div>
      </div>
    </div>
  );
}

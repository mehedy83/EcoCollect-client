"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CalendarClock, CheckCircle2, ClipboardList, PackageCheck, Recycle, Sparkles,
} from "lucide-react";
import { PageHeading, StatCard } from "@/components/Bits";
import { BarChartCard, PieChartCard } from "@/components/Charts";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { chartSeries, formatKg, pick, pickStats } from "@/lib/utils";

export default function OperatorDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.getOperatorDashboard()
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
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  const cards = [
    [ClipboardList, "Total Assigned Requests", pick(stats, ["totalAssignedRequests", "totalAssigned", "totalRequests", "total"])],
    [Sparkles, "New Assigned Requests", pick(stats, ["newAssignedRequests", "newAssigned", "newRequests", "pendingRequests"])],
    [CalendarClock, "Scheduled Pickups", pick(stats, ["scheduledPickups", "scheduled"])],
    [PackageCheck, "Collected Requests", pick(stats, ["collectedRequests", "collected"])],
    [CheckCircle2, "Completed Requests", pick(stats, ["completedRequests", "completed"])],
    [Recycle, "Total Collected Waste", formatKg(pick(stats, ["totalCollectedWeight", "totalWasteCollected", "totalWeight"]))],
  ];

  const collectionData = chartSeries(
    stats,
    ["collectionStatistics", "monthlyCollections", "collectionsByMonth", "monthlyStats"],
    ["value", "count", "total", "requests", "collections", "weight", "kg"]
  );
  const categoryData = chartSeries(
    stats,
    ["categoryDistribution", "wasteCategoryDistribution", "byCategory", "collectedByCategory"],
    ["value", "weight", "kg", "totalWeight", "count", "total"]
  );
  const weightData = chartSeries(
    stats,
    ["weightStatistics", "monthlyWeight", "collectedWeightByMonth"],
    ["value", "weight", "kg", "totalWeight", "total", "count"]
  );

  return (
    <div>
      <PageHeading
        title="Operator Overview"
        subtitle="Your assigned pickups, collections and recycling workload."
        action={
          <Link href="/operator/requests" className={buttonVariants({ size: "lg" })}>
            View Assigned Requests
          </Link>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([Icon, label, value], i) => (
          <StatCard key={label} icon={Icon} label={label} value={value} index={i} />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <BarChartCard title="Collection Statistics" data={collectionData} />
        <PieChartCard title="Waste Category Distribution" data={categoryData} />
        <div className="lg:col-span-2">
          <BarChartCard title="Collected Waste Weight (kg)" data={weightData.length ? weightData : categoryData} color="#84cc16" />
        </div>
      </div>
    </div>
  );
}

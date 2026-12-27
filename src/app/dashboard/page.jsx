"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CalendarClock, CheckCircle2, ClipboardList, Clock, PlusCircle, Recycle, Wallet,
} from "lucide-react";
import { EmptyState, PageHeading, StatCard, StatusBadge } from "@/components/Bits";
import { PieChartCard } from "@/components/Charts";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import {
  chartSeries, formatDate, formatKg, formatMoney, pick, pickList, pickStats,
} from "@/lib/utils";

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api.getCustomerDashboard()
      .then((res) => {
        const data = pickStats(res);
        setStats(data);
        const fromDash = data?.recentRequests || data?.recent || res?.data?.recentRequests;
        if (Array.isArray(fromDash)) setRecent(fromDash);
        else {
          api.getMyRequests({ page: 1, limit: 5, sort: "newest" })
            .then((r) => setRecent(pickList(r)))
            .catch(() => setRecent([]));
        }
      })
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
    [ClipboardList, "Total Requests", pick(stats, ["totalRequests", "total"])],
    [Clock, "Pending Requests", pick(stats, ["pendingRequests", "pending"])],
    [CalendarClock, "Scheduled Pickups", pick(stats, ["scheduledPickups", "scheduled"])],
    [CheckCircle2, "Completed Collections", pick(stats, ["completedCollections", "completedRequests", "completed"])],
    [Recycle, "Total Waste Collected", formatKg(pick(stats, ["totalWasteCollected", "totalCollectedWeight", "totalWeight"]))],
    [Wallet, "Total Amount Paid", formatMoney(pick(stats, ["totalAmountPaid", "totalPaid", "totalSpent"]))],
  ];

  const statusData = chartSeries(stats, ["statusDistribution", "requestStatusDistribution", "statusOverview", "byStatus"]);

  return (
    <div>
      <PageHeading
        title="Dashboard Overview"
        subtitle="Your collection requests, pickups and payments at a glance."
        action={
          <Link href="/dashboard/request-pickup" className={buttonVariants({ size: "lg" })}>
            <PlusCircle className="h-5 w-5" /> Request Pickup
          </Link>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([Icon, label, value], i) => (
          <StatCard key={label} icon={Icon} label={label} value={value} index={i} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <PieChartCard title="Request Status Overview" data={statusData} />
        </div>
        <Card className="xl:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Collection Requests</CardTitle>
            <Link href="/dashboard/requests" className="text-sm font-bold text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <EmptyState
                title="No requests yet"
                message="Request your first waste pickup and it will appear here."
                action={<Link href="/dashboard/request-pickup" className={buttonVariants()}>Request Pickup</Link>}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Est. Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.slice(0, 5).map((r) => (
                    <TableRow key={r._id}>
                      <TableCell className="font-bold">{r.requestNumber || r._id}</TableCell>
                      <TableCell>{formatDate(r.createdAt)}</TableCell>
                      <TableCell>{formatMoney(r.finalFee ?? r.estimatedFee)}</TableCell>
                      <TableCell><StatusBadge status={r.status} /></TableCell>
                      <TableCell className="text-right">
                        <Link href={`/dashboard/requests/${r._id}`} className="font-bold text-primary hover:underline">
                          View
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

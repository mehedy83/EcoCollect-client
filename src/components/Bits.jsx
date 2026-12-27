"use client";

import { motion } from "motion/react";
import { CheckCircle2, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDate, formatKg, formatMoney, prettyStatus } from "@/lib/utils";

const STATUS_VARIANT = {
  REQUESTED: "warning",
  APPROVED: "info",
  SCHEDULED: "violet",
  COLLECTED: "info",
  AWAITING_PAYMENT: "warning",
  PAID: "success",
  COMPLETED: "success",
  REJECTED: "destructive",
  CANCELLED: "muted",
  UNPAID: "warning",
  PENDING: "warning",
  FAILED: "destructive",
  PROCESSED: "success",
  ACTIVE: "success",
  INACTIVE: "muted",
};

export function StatusBadge({ status }) {
  if (!status) return <Badge variant="muted">—</Badge>;
  return <Badge variant={STATUS_VARIANT[status] || "default"}>{prettyStatus(status)}</Badge>;
}

export function StatCard({ icon: Icon, label, value, hint, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className="h-full"
    >
      <Card className="h-full">
        <CardContent className="flex items-start gap-4 pt-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
            {Icon ? <Icon className="h-6 w-6" /> : null}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-muted-foreground">{label}</span>
            <span className="block font-display text-2xl font-extrabold">{value}</span>
            {hint ? <span className="block text-xs text-muted-foreground">{hint}</span> : null}
          </span>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function EmptyState({ title = "Nothing here yet", message, action }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Inbox className="h-7 w-7" />
        </span>
        <h3 className="font-display text-xl font-bold">{title}</h3>
        {message ? <p className="max-w-md text-sm text-muted-foreground">{message}</p> : null}
        {action}
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </div>
  );
}

export function Pagination({ page, totalPages, onPage }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft className="h-4 w-4" /> Prev
      </Button>
      {Array.from({ length: totalPages }).map((_, i) => (
        <Button
          key={i}
          size="sm"
          variant={page === i + 1 ? "default" : "outline"}
          onClick={() => onPage(i + 1)}
          aria-label={`Page ${i + 1}`}
        >
          {i + 1}
        </Button>
      ))}
      <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = "Delete", loading }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={message}>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="destructive" onClick={onConfirm} disabled={loading}>
          {loading ? "Working…" : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}

export function PageHeading({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

const TIMELINE = [
  ["REQUESTED", "Request submitted"],
  ["APPROVED", "Approved & operator assigned"],
  ["SCHEDULED", "Pickup scheduled"],
  ["COLLECTED", "Waste collected"],
  ["AWAITING_PAYMENT", "Awaiting payment"],
  ["PAID", "Payment completed"],
  ["COMPLETED", "Recycled & completed"],
];

export function StatusTimeline({ request }) {
  const status = request?.status;
  if (status === "REJECTED" || status === "CANCELLED") {
    return (
      <div className="rounded-2xl border border-border bg-muted/50 p-4 text-sm">
        <StatusBadge status={status} />
        {request?.rejectionReason ? (
          <p className="mt-2 text-muted-foreground">Reason: {request.rejectionReason}</p>
        ) : null}
      </div>
    );
  }
  const history = Array.isArray(request?.statusHistory) ? request.statusHistory : [];
  const atFor = (s) => history.find((h) => (h.status || h.to) === s)?.at || history.find((h) => (h.status || h.to) === s)?.createdAt;
  const currentIdx = Math.max(0, TIMELINE.findIndex(([s]) => s === status));
  return (
    <ol className="space-y-0">
      {TIMELINE.map(([s, label], i) => {
        const done = i <= currentIdx;
        const at = atFor(s);
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {i < TIMELINE.length - 1 ? (
              <span className={cn("absolute left-[11px] top-6 h-full w-0.5", i < currentIdx ? "bg-emerald-500" : "bg-border")} />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                done ? "border-emerald-500 bg-emerald-500 text-white" : "border-border bg-card text-muted-foreground"
              )}
            >
              {done ? <CheckCircle2 className="h-4 w-4" /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <span>
              <span className={cn("block text-sm font-bold", !done && "text-muted-foreground")}>{label}</span>
              {at ? <span className="block text-xs text-muted-foreground">{formatDate(at)}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function RequestItemsTable({ items = [], showRecycling = true }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">No waste items recorded.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/70 text-left">
          <tr>
            <th className="px-4 py-3 font-bold text-muted-foreground">Category</th>
            <th className="px-4 py-3 font-bold text-muted-foreground">Price / kg</th>
            <th className="px-4 py-3 font-bold text-muted-foreground">Estimated</th>
            <th className="px-4 py-3 font-bold text-muted-foreground">Actual</th>
            {showRecycling ? <th className="px-4 py-3 font-bold text-muted-foreground">Recyclable</th> : null}
            {showRecycling ? <th className="px-4 py-3 font-bold text-muted-foreground">Non-recyclable</th> : null}
            {showRecycling ? <th className="px-4 py-3 font-bold text-muted-foreground">Processing</th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={item.categoryId || i} className="border-t border-border">
              <td className="px-4 py-3">
                <span className="flex items-center gap-3">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                  ) : null}
                  <span>
                    <span className="block font-bold">{item.categoryName || "Waste category"}</span>
                    {item.description ? (
                      <span className="block text-xs text-muted-foreground">{item.description}</span>
                    ) : null}
                  </span>
                </span>
              </td>
              <td className="px-4 py-3">{formatMoney(item.pricePerKg)}</td>
              <td className="px-4 py-3">{formatKg(item.estimatedKg)}</td>
              <td className="px-4 py-3">{formatKg(item.actualKg)}</td>
              {showRecycling ? <td className="px-4 py-3">{formatKg(item.recyclableKg)}</td> : null}
              {showRecycling ? <td className="px-4 py-3">{formatKg(item.nonRecyclableKg)}</td> : null}
              {showRecycling ? (
                <td className="px-4 py-3"><StatusBadge status={item.processingStatus || "PENDING"} /></td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DetailRow({ label, value }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 border-b border-border py-2.5 text-sm last:border-0">
      <span className="font-semibold text-muted-foreground">{label}</span>
      <span className="text-right font-bold">{value ?? "—"}</span>
    </div>
  );
}

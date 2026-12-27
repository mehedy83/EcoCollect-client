"use client";

import { DetailRow, RequestItemsTable, StatusBadge, StatusTimeline } from "./Bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatKg, formatMoney } from "@/lib/utils";

// Shared read-only request summary used by customer / operator / admin.
export default function RequestDetails({ request: r, showCustomer = false, children }) {
  if (!r) return null;
  const recyclable = (r.items || []).reduce((s, i) => s + (Number(i.recyclableKg) || 0), 0);
  const nonRecyclable = (r.items || []).reduce((s, i) => s + (Number(i.nonRecyclableKg) || 0), 0);
  const actual = (r.items || []).reduce((s, i) => s + (Number(i.actualKg) || 0), 0);
  const hasRecycling = recyclable > 0 || nonRecyclable > 0 || r.recyclingCenterName || r.processingNotes;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-2xl">{r.requestNumber || "Collection Request"}</CardTitle>
              <div className="flex gap-2">
                <StatusBadge status={r.status} />
                <StatusBadge status={r.paymentStatus} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-x-8 sm:grid-cols-2">
              {showCustomer ? <DetailRow label="Customer" value={r.customerName} /> : null}
              {showCustomer ? <DetailRow label="Customer email" value={r.customerEmail} /> : null}
              {showCustomer ? <DetailRow label="Customer phone" value={r.customerPhone} /> : null}
              <DetailRow label="Pickup address" value={r.pickupAddress} />
              <DetailRow label="Area" value={[r.areaName, r.city].filter(Boolean).join(", ") || "—"} />
              <DetailRow label="Preferred date" value={formatDate(r.preferredDate)} />
              <DetailRow label="Preferred time" value={r.timeSlot} />
              <DetailRow label="Scheduled date" value={r.scheduledDate ? formatDate(r.scheduledDate) : "Not scheduled yet"} />
              <DetailRow label="Scheduled time" value={r.scheduledTimeSlot || "—"} />
              <DetailRow label="Assigned operator" value={r.operatorName || "Not assigned yet"} />
              {r.operatorEmail ? <DetailRow label="Operator email" value={r.operatorEmail} /> : null}
              <DetailRow label="Estimated fee" value={formatMoney(r.estimatedFee)} />
              <DetailRow
                label="Final fee"
                value={r.finalFee !== undefined && r.finalFee !== null ? formatMoney(r.finalFee) : "Calculated after collection"}
              />
              <DetailRow label="Requested on" value={formatDate(r.createdAt)} />
              {r.collectedAt ? <DetailRow label="Collected on" value={formatDate(r.collectedAt)} /> : null}
            </div>
            {r.instructions ? (
              <p className="mt-4 rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                <strong>Instructions:</strong> {r.instructions}
              </p>
            ) : null}
            {r.rejectionReason ? (
              <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                <strong>Rejection reason:</strong> {r.rejectionReason}
              </p>
            ) : null}
            {r.collectionNotes ? (
              <p className="mt-4 rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                <strong>Collection notes:</strong> {r.collectionNotes}
              </p>
            ) : null}
            {r.proofImage ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-bold">Collection proof</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.proofImage} alt="Collection proof" className="h-52 w-full max-w-md rounded-2xl object-cover" />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Waste Categories</CardTitle></CardHeader>
          <CardContent>
            <RequestItemsTable items={r.items || []} />
          </CardContent>
        </Card>

        {hasRecycling ? (
          <Card>
            <CardHeader><CardTitle className="text-lg">Recycling Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-x-8 sm:grid-cols-2">
                <DetailRow label="Actual collected" value={formatKg(actual)} />
                <DetailRow label="Recyclable" value={formatKg(recyclable)} />
                <DetailRow label="Non-recyclable" value={formatKg(nonRecyclable)} />
                <DetailRow
                  label="Recycling rate"
                  value={actual > 0 ? `${Math.round((recyclable / actual) * 100)}%` : "—"}
                />
                <DetailRow label="Recycling center" value={r.recyclingCenterName || "—"} />
              </div>
              {r.processingNotes ? (
                <p className="mt-4 rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                  <strong>Processing notes:</strong> {r.processingNotes}
                </p>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        {children}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">Status Timeline</CardTitle></CardHeader>
        <CardContent>
          <StatusTimeline request={r} />
        </CardContent>
      </Card>
    </div>
  );
}

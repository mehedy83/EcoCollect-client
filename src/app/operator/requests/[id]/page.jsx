"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowLeft, CalendarClock, Loader2, PackageCheck } from "lucide-react";
import { EmptyState, PageHeading } from "@/components/Bits";
import ImageUpload from "@/components/ImageUpload";
import RequestDetails from "@/components/RequestDetails";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { TIME_SLOTS, formatMoney } from "@/lib/utils";

export default function OperatorRequestPage({ params }) {
  const { id } = use(params);
  const [request, setRequest] = useState(undefined);
  const [schedule, setSchedule] = useState({ scheduledDate: "", timeSlot: TIME_SLOTS[0] });
  const [actuals, setActuals] = useState({});
  const [proofImage, setProofImage] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.getOperatorRequest(id);
      const data = res?.data || res?.request || res;
      setRequest(data);
      setSchedule({
        scheduledDate: data?.scheduledDate?.slice(0, 10) || data?.preferredDate?.slice(0, 10) || "",
        timeSlot: data?.scheduledTimeSlot || data?.timeSlot || TIME_SLOTS[0],
      });
      const init = {};
      (data?.items || []).forEach((item) => {
        init[item.categoryId] = item.actualKg ?? "";
      });
      setActuals(init);
      setProofImage(data?.proofImage || "");
      setCollectionNotes(data?.collectionNotes || "");
    } catch (err) {
      toast.error(err.message);
      setRequest(null);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const previewFee = useMemo(
    () =>
      (request?.items || []).reduce(
        (sum, item) => sum + (Number(actuals[item.categoryId]) || 0) * (Number(item.pricePerKg) || 0),
        0
      ),
    [request, actuals]
  );

  if (request === undefined) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (!request) {
    return (
      <EmptyState
        title="Request not found"
        message="This request may not exist, or it is not assigned to you."
        action={<Link href="/operator/requests" className={buttonVariants()}>Back to Assigned Requests</Link>}
      />
    );
  }

  const canSchedule = ["APPROVED", "SCHEDULED"].includes(request.status);
  const canCollect = ["SCHEDULED", "APPROVED"].includes(request.status);
  const today = new Date().toISOString().slice(0, 10);

  const saveSchedule = async (e) => {
    e.preventDefault();
    if (!schedule.scheduledDate) return toast.error("Please select a pickup date.");
    if (schedule.scheduledDate < today && request.status !== "SCHEDULED") {
      return toast.error("Scheduled date cannot be in the past.");
    }
    setBusy("schedule");
    try {
      await api.scheduleRequest(id, schedule);
      toast.success("Pickup scheduled. The customer has been notified.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const saveCollection = async (e) => {
    e.preventDefault();
    const items = [];
    for (const item of request.items || []) {
      const actualKg = Number(actuals[item.categoryId]);
      if (!actualKg || actualKg <= 0) {
        return toast.error(`Enter the actual collected weight for ${item.categoryName}.`);
      }
      items.push({ categoryId: item.categoryId, actualKg });
    }
    setBusy("collect");
    try {
      await api.collectRequest(id, {
        items,
        ...(proofImage ? { proofImage } : {}),
        ...(collectionNotes.trim() ? { collectionNotes: collectionNotes.trim() } : {}),
      });
      toast.success("Collection recorded. Final fee calculated — awaiting customer payment.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <Link href="/operator/requests" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Assigned Requests
      </Link>
      <PageHeading title="Manage Collection" subtitle="Schedule the pickup, then record actual collected weights." />

      <RequestDetails request={request} showCustomer>
        {canSchedule ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarClock className="h-5 w-5 text-primary" /> Confirm Pickup Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveSchedule} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <div className="space-y-2">
                  <Label htmlFor="scheduledDate">Pickup date *</Label>
                  <Input
                    id="scheduledDate" type="date" min={today} value={schedule.scheduledDate}
                    onChange={(e) => setSchedule({ ...schedule, scheduledDate: e.target.value })} required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timeSlot">Time slot *</Label>
                  <Select
                    id="timeSlot" value={schedule.timeSlot}
                    onChange={(e) => setSchedule({ ...schedule, timeSlot: e.target.value })}
                  >
                    {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </div>
                <Button type="submit" size="lg" disabled={busy === "schedule"}>
                  {busy === "schedule" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save Schedule
                </Button>
              </form>
              <p className="mt-3 text-sm text-muted-foreground">
                Customer preference: {request.preferredDate?.slice(0, 10)} · {request.timeSlot}
              </p>
            </CardContent>
          </Card>
        ) : null}

        {canCollect ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <PackageCheck className="h-5 w-5 text-primary" /> Record Waste Collection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveCollection} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  {(request.items || []).map((item) => (
                    <div key={item.categoryId} className="space-y-2 rounded-2xl border border-border p-4">
                      <Label htmlFor={`actual-${item.categoryId}`}>
                        {item.categoryName} — actual weight (kg) *
                      </Label>
                      <Input
                        id={`actual-${item.categoryId}`} type="number" min="0.1" step="0.1" inputMode="decimal"
                        placeholder={`Estimated ${item.estimatedKg} kg`}
                        value={actuals[item.categoryId] ?? ""}
                        onChange={(e) => setActuals({ ...actuals, [item.categoryId]: e.target.value })}
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        Saved price {formatMoney(item.pricePerKg)} / kg
                        {Number(actuals[item.categoryId]) > 0
                          ? ` · subtotal ${formatMoney(Number(actuals[item.categoryId]) * Number(item.pricePerKg || 0))}`
                          : ""}
                      </p>
                    </div>
                  ))}
                </div>
                <ImageUpload label="Collection proof image" value={proofImage} onChange={setProofImage} />
                <div className="space-y-2">
                  <Label htmlFor="notes">Collection notes (optional)</Label>
                  <Textarea
                    id="notes" placeholder="Anything notable about this collection…"
                    value={collectionNotes} onChange={(e) => setCollectionNotes(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-muted/60 px-5 py-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">Final fee preview</p>
                    <p className="font-display text-2xl font-extrabold text-primary">{formatMoney(previewFee)}</p>
                    <p className="text-xs text-muted-foreground">
                      Calculated on the server from actual weight × saved price per kg.
                    </p>
                  </div>
                  <Button type="submit" size="lg" disabled={busy === "collect"}>
                    {busy === "collect" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageCheck className="h-4 w-4" />}
                    {busy === "collect" ? "Saving…" : "Save Collection"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : null}

        {["COLLECTED", "AWAITING_PAYMENT"].includes(request.status) ? (
          <Card>
            <CardContent className="pt-5">
              <p className="font-display text-lg font-bold">
                Final fee: <span className="text-primary">{formatMoney(request.finalFee)}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Waiting for the customer to pay. After payment, record the recycling
                split from the Recycling page.
              </p>
              <Link href="/operator/recycling" className={`${buttonVariants({ variant: "outline" })} mt-4`}>
                Go to Recycling
              </Link>
            </CardContent>
          </Card>
        ) : null}

        {["PAID", "COMPLETED"].includes(request.status) ? (
          <Card>
            <CardContent className="pt-5">
              <p className="font-display text-lg font-bold">
                {request.status === "COMPLETED" ? "Collection completed" : "Payment received"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {request.status === "COMPLETED"
                  ? "All categories have been processed and the customer has the recycling summary."
                  : "Record the recyclable / non-recyclable split to finish this collection."}
              </p>
              <Link href="/operator/recycling" className={`${buttonVariants({ variant: "outline" })} mt-4`}>
                Go to Recycling
              </Link>
            </CardContent>
          </Card>
        ) : null}
      </RequestDetails>
    </div>
  );
}

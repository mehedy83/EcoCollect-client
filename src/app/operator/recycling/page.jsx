"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, ChevronDown, Loader2, Recycle } from "lucide-react";
import { EmptyState, PageHeading, StatusBadge, TableSkeleton } from "@/components/Bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { cn, formatDate, formatKg, pickList } from "@/lib/utils";

function RecyclingForm({ request: r, centers, onSaved }) {
  const [open, setOpen] = useState(false);
  const [splits, setSplits] = useState(() => {
    const init = {};
    (r.items || []).forEach((item) => {
      init[item.categoryId] = {
        recyclableKg: item.recyclableKg ?? "",
        nonRecyclableKg: item.nonRecyclableKg ?? "",
      };
    });
    return init;
  });
  const [centerId, setCenterId] = useState(r.recyclingCenterId || "");
  const [notes, setNotes] = useState(r.processingNotes || "");
  const [busy, setBusy] = useState("");

  const setSplit = (id, field, value) =>
    setSplits((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));

  const validate = () => {
    for (const item of r.items || []) {
      const rec = Number(splits[item.categoryId]?.recyclableKg);
      const non = Number(splits[item.categoryId]?.nonRecyclableKg);
      const actual = Number(item.actualKg) || 0;
      if (Number.isNaN(rec) || Number.isNaN(non) || rec < 0 || non < 0) {
        return `Enter recyclable and non-recyclable weights for ${item.categoryName}.`;
      }
      if (Math.abs(rec + non - actual) > 0.01) {
        return `${item.categoryName}: recyclable + non-recyclable must equal the actual collected weight (${actual} kg). Currently ${+(rec + non).toFixed(2)} kg.`;
      }
    }
    return null;
  };

  const save = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return toast.error(problem);
    setBusy("save");
    try {
      await api.saveRecycling(r._id, {
        items: (r.items || []).map((item) => ({
          categoryId: item.categoryId,
          recyclableKg: Number(splits[item.categoryId].recyclableKg),
          nonRecyclableKg: Number(splits[item.categoryId].nonRecyclableKg),
        })),
        ...(centerId ? { recyclingCenterId: centerId } : {}),
        ...(notes.trim() ? { processingNotes: notes.trim() } : {}),
      });
      toast.success("Recycling information saved.");
      await onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const complete = async () => {
    setBusy("complete");
    try {
      await api.completeRequest(r._id);
      toast.success("Request marked as completed. The customer has been notified.");
      await onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const allProcessed =
    (r.items || []).length > 0 &&
    (r.items || []).every((i) => i.processingStatus === "PROCESSED");

  return (
    <Card>
      <CardContent className="pt-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full flex-wrap items-center justify-between gap-3 text-left"
          aria-expanded={open}
        >
          <span>
            <span className="block font-display text-lg font-bold">{r.requestNumber || r._id}</span>
            <span className="block text-sm text-muted-foreground">
              {r.customerName || "Customer"} · collected {formatDate(r.collectedAt || r.createdAt)} ·{" "}
              {(r.items || []).map((i) => i.categoryName).filter(Boolean).join(", ")}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <StatusBadge status={r.status} />
            <ChevronDown className={cn("h-5 w-5 transition-transform", open && "rotate-180")} />
          </span>
        </button>

        {open ? (
          <form onSubmit={save} className="mt-5 space-y-5 border-t border-border pt-5">
            {(r.items || []).map((item) => {
              const rec = Number(splits[item.categoryId]?.recyclableKg) || 0;
              const non = Number(splits[item.categoryId]?.nonRecyclableKg) || 0;
              const actual = Number(item.actualKg) || 0;
              const balanced = Math.abs(rec + non - actual) <= 0.01;
              return (
                <div key={item.categoryId} className="rounded-2xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold">{item.categoryName}</h3>
                    <span className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-muted-foreground">
                        Actual: {formatKg(actual)}
                      </span>
                      <StatusBadge status={item.processingStatus || "PENDING"} />
                    </span>
                  </div>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor={`rec-${r._id}-${item.categoryId}`}>Recyclable weight (kg) *</Label>
                      <Input
                        id={`rec-${r._id}-${item.categoryId}`} type="number" min="0" step="0.1" inputMode="decimal"
                        value={splits[item.categoryId]?.recyclableKg ?? ""}
                        onChange={(e) => setSplit(item.categoryId, "recyclableKg", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`non-${r._id}-${item.categoryId}`}>Non-recyclable weight (kg) *</Label>
                      <Input
                        id={`non-${r._id}-${item.categoryId}`} type="number" min="0" step="0.1" inputMode="decimal"
                        value={splits[item.categoryId]?.nonRecyclableKg ?? ""}
                        onChange={(e) => setSplit(item.categoryId, "nonRecyclableKg", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <p className={cn("mt-2 text-xs font-bold", balanced ? "text-emerald-600" : "text-amber-600")}>
                    {balanced
                      ? "Balanced: recyclable + non-recyclable = actual weight."
                      : `Recyclable + non-recyclable = ${+(rec + non).toFixed(2)} kg, must equal ${actual} kg.`}
                  </p>
                </div>
              );
            })}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`center-${r._id}`}>Recycling center (optional)</Label>
                <Select id={`center-${r._id}`} value={centerId} onChange={(e) => setCenterId(e.target.value)}>
                  <option value="">Select a recycling center</option>
                  {centers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}{c.city || c.location ? ` — ${c.city || c.location}` : ""}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`notes-${r._id}`}>Processing notes (optional)</Label>
                <Textarea
                  id={`notes-${r._id}`} placeholder="How was the waste processed?"
                  value={notes} onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={busy !== ""}>
                {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Recycle className="h-4 w-4" />}
                Save Recycling Info
              </Button>
              <Button
                type="button" variant="gold" size="lg" onClick={complete}
                disabled={busy !== "" || !allProcessed}
                title={allProcessed ? "" : "Save recycling info for all categories first"}
              >
                {busy === "complete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Mark as Completed
              </Button>
            </div>
            {!allProcessed ? (
              <p className="text-xs text-muted-foreground">
                The complete button unlocks once every category is saved as processed.
              </p>
            ) : null}
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function OperatorRecyclingPage() {
  const [rows, setRows] = useState(null);
  const [centers, setCenters] = useState([]);

  const load = useCallback(async () => {
    try {
      const res = await api.getOperatorRecycling();
      setRows(pickList(res));
    } catch (err) {
      toast.error(err.message);
      setRows([]);
    }
  }, []);

  useEffect(() => {
    load();
    api.getRecyclingCenters()
      .then((res) => setCenters(pickList(res)))
      .catch(() => setCenters([]));
  }, [load]);

  return (
    <div>
      <PageHeading
        title="Waste Sorting & Recycling"
        subtitle="Paid collections waiting for their recyclable / non-recyclable split."
      />
      {rows === null ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Nothing to process"
          message="Once a customer pays for a collection, it will appear here for recycling records."
        />
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <RecyclingForm key={r._id} request={r} centers={centers} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}

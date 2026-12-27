"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ClipboardCheck, Loader2,
  MapPin, Package, Scale, Send,
} from "lucide-react";
import { categoryImage } from "@/components/CategoryCard";
import { DetailRow, EmptyState, PageHeading } from "@/components/Bits";
import ImageUpload from "@/components/ImageUpload";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { TIME_SLOTS, cn, formatDate, formatMoney, pickList } from "@/lib/utils";

const STEPS = [
  [Package, "Categories"],
  [Scale, "Quantities"],
  [MapPin, "Pickup Info"],
  [ClipboardCheck, "Review"],
  [Send, "Submit"],
];

export default function RequestPickupPage() {
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState(null);
  const [areas, setAreas] = useState([]);
  const [selected, setSelected] = useState({}); // categoryId -> { estimatedKg, description, image }
  const [pickup, setPickup] = useState({
    pickupAddress: "", areaId: "", preferredDate: "", timeSlot: TIME_SLOTS[0], instructions: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(pickList(res)))
      .catch(() => setCategories([]));
    api.getAreas()
      .then((res) => setAreas(pickList(res)))
      .catch(() => setAreas([]));
  }, []);

  const selectedList = useMemo(
    () =>
      (categories || [])
        .filter((c) => selected[c._id])
        .map((c) => ({ category: c, ...selected[c._id] })),
    [categories, selected]
  );

  const estimatedFee = selectedList.reduce(
    (sum, { category, estimatedKg }) => sum + (Number(estimatedKg) || 0) * (Number(category.pricePerKg) || 0),
    0
  );

  const toggle = (c) =>
    setSelected((prev) => {
      const next = { ...prev };
      if (next[c._id]) delete next[c._id];
      else next[c._id] = { estimatedKg: "", description: "", image: "" };
      return next;
    });

  const updateItem = (id, patch) =>
    setSelected((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  const today = new Date().toISOString().slice(0, 10);

  const validateStep = () => {
    if (step === 1 && selectedList.length === 0) return "Select at least one waste category.";
    if (step === 2) {
      for (const { category, estimatedKg } of selectedList) {
        if (!estimatedKg || Number(estimatedKg) <= 0) {
          return `Enter an estimated weight (kg) for ${category.name}.`;
        }
      }
    }
    if (step === 3) {
      if (!pickup.pickupAddress.trim()) return "Pickup address is required.";
      if (!pickup.areaId) return "Please select your service area.";
      if (!pickup.preferredDate) return "Please choose a preferred pickup date.";
      if (pickup.preferredDate < today) return "Preferred date cannot be in the past.";
      if (!pickup.timeSlot) return "Please choose a time slot.";
    }
    return null;
  };

  const next = () => {
    const problem = validateStep();
    if (problem) return toast.error(problem);
    setStep((s) => Math.min(5, s + 1));
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await api.createRequest({
        items: selectedList.map(({ category, estimatedKg, description, image }) => ({
          categoryId: category._id,
          estimatedKg: Number(estimatedKg),
          ...(description?.trim() ? { description: description.trim() } : {}),
          ...(image ? { image } : {}),
        })),
        pickupAddress: pickup.pickupAddress.trim(),
        areaId: pickup.areaId,
        preferredDate: pickup.preferredDate,
        timeSlot: pickup.timeSlot,
        ...(pickup.instructions.trim() ? { instructions: pickup.instructions.trim() } : {}),
      });
      const created = res?.data || res?.request || res || {};
      setConfirmation(created);
      toast.success("Collection request submitted!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="flex flex-col items-center pt-10 text-center">
            <CheckCircle2 className="h-16 w-16 text-emerald-600" />
            <h1 className="mt-4 font-display text-3xl font-extrabold">Request submitted!</h1>
            <p className="mt-2 text-muted-foreground">
              Your collection request has been created with status{" "}
              <strong>Requested</strong> and payment status <strong>Unpaid</strong>.
              Our admin team will review it and assign an operator.
            </p>
            <div className="mt-7 w-full text-left">
              <DetailRow label="Request number" value={confirmation.requestNumber || confirmation._id || "—"} />
              <DetailRow label="Estimated fee" value={formatMoney(confirmation.estimatedFee ?? estimatedFee)} />
              <DetailRow label="Preferred date" value={formatDate(confirmation.preferredDate || pickup.preferredDate)} />
              <DetailRow label="Time slot" value={confirmation.timeSlot || pickup.timeSlot} />
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3 pb-2">
              {confirmation._id ? (
                <Link href={`/dashboard/requests/${confirmation._id}`} className={buttonVariants({ size: "lg" })}>
                  View Request
                </Link>
              ) : null}
              <Link href="/dashboard/requests" className={buttonVariants({ variant: "outline", size: "lg" })}>
                My Requests
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedArea = areas.find((a) => a._id === pickup.areaId);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading
        title="Request Waste Pickup"
        subtitle="Five quick steps — categories, quantities, pickup info, review and submit."
      />

      {/* Stepper */}
      <ol className="mb-8 grid grid-cols-5 gap-2">
        {STEPS.map(([Icon, label], i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <li key={label} className="flex flex-col items-center gap-1.5 text-center">
              <span
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-full border-2 font-bold",
                  done && "border-emerald-600 bg-emerald-600 text-white",
                  current && "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
                  !done && !current && "border-border bg-card text-muted-foreground"
                )}
              >
                {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
              </span>
              <span className={cn("text-xs font-bold sm:text-sm", !current && "text-muted-foreground")}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <Card>
        <CardContent className="pt-6">
          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl font-bold">Step 1 — Select waste categories</h2>
              <p className="mt-1 text-sm text-muted-foreground">You can select multiple categories in one request.</p>
              <div className="mt-6">
                {categories === null ? (
                  <CardSkeletonGrid count={6} />
                ) : categories.length === 0 ? (
                  <EmptyState title="No categories available" message="Collection categories are being set up. Please try again later." />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((c, i) => {
                      const active = !!selected[c._id];
                      return (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => toggle(c)}
                          aria-pressed={active}
                          className={cn(
                            "overflow-hidden rounded-2xl border-2 bg-card text-left transition-all",
                            active ? "border-emerald-600 ring-2 ring-emerald-200 dark:ring-emerald-900" : "border-border hover:border-emerald-300"
                          )}
                        >
                          <span className="relative block">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={categoryImage(c, i)} alt={c.name} className="h-32 w-full object-cover" />
                            {active ? (
                              <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white">
                                <Check className="h-4 w-4" />
                              </span>
                            ) : null}
                          </span>
                          <span className="block p-4">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-display text-lg font-bold">{c.name}</span>
                              <Badge>{formatMoney(c.pricePerKg)} / kg</Badge>
                            </span>
                            <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{c.description}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-2xl font-bold">Step 2 — Estimated quantities</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Estimates help us plan and price your request. The operator records the
                actual weight at collection, and the final fee uses that weight.
              </p>
              <div className="mt-6 space-y-5">
                {selectedList.map(({ category, estimatedKg, description, image }, i) => (
                  <div key={category._id} className="rounded-2xl border border-border p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-3 font-display text-lg font-bold">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={categoryImage(category, i)} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        {category.name}
                      </h3>
                      <Badge>{formatMoney(category.pricePerKg)} / kg</Badge>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor={`kg-${category._id}`}>Estimated weight (kg) *</Label>
                        <Input
                          id={`kg-${category._id}`} type="number" min="0.1" step="0.1" inputMode="decimal"
                          placeholder="e.g. 10" value={estimatedKg}
                          onChange={(e) => updateItem(category._id, { estimatedKg: e.target.value })}
                        />
                        {Number(estimatedKg) > 0 ? (
                          <p className="text-xs font-semibold text-muted-foreground">
                            ≈ {formatMoney(Number(estimatedKg) * Number(category.pricePerKg || 0))}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`desc-${category._id}`}>Description (optional)</Label>
                        <Input
                          id={`desc-${category._id}`} placeholder="e.g. Bottles and containers, rinsed"
                          value={description}
                          onChange={(e) => updateItem(category._id, { description: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <ImageUpload
                        label="Waste image"
                        value={image}
                        onChange={(url) => updateItem(category._id, { image: url })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-2xl font-bold">Step 3 — Pickup information</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Pickup address *</Label>
                  <Textarea
                    id="address" placeholder="House, road, block — full pickup address"
                    value={pickup.pickupAddress}
                    onChange={(e) => setPickup({ ...pickup, pickupAddress: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="area">City / service area *</Label>
                  <Select
                    id="area" value={pickup.areaId}
                    onChange={(e) => setPickup({ ...pickup, areaId: e.target.value })}
                  >
                    <option value="">Select your area</option>
                    {areas.map((a) => (
                      <option key={a._id} value={a._id}>{a.name}{a.city ? `, ${a.city}` : ""}</option>
                    ))}
                  </Select>
                  {areas.length === 0 ? (
                    <p className="text-xs font-semibold text-amber-600">
                      No active service areas are available yet — please try again later.
                    </p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Preferred pickup date *</Label>
                  <Input
                    id="date" type="date" min={today} value={pickup.preferredDate}
                    onChange={(e) => setPickup({ ...pickup, preferredDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slot">Preferred time slot *</Label>
                  <Select
                    id="slot" value={pickup.timeSlot}
                    onChange={(e) => setPickup({ ...pickup, timeSlot: e.target.value })}
                  >
                    {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="instructions">Additional instructions (optional)</Label>
                  <Textarea
                    id="instructions" placeholder="e.g. Call on arrival, waste kept at the gate"
                    value={pickup.instructions}
                    onChange={(e) => setPickup({ ...pickup, instructions: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {step >= 4 && (
            <div>
              <h2 className="font-display text-2xl font-bold">
                {step === 4 ? "Step 4 — Review your request" : "Step 5 — Submit request"}
              </h2>
              <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="bg-muted/70 text-left">
                    <tr>
                      <th className="px-4 py-3 font-bold text-muted-foreground">Category</th>
                      <th className="px-4 py-3 font-bold text-muted-foreground">Estimated</th>
                      <th className="px-4 py-3 font-bold text-muted-foreground">Unit price</th>
                      <th className="px-4 py-3 text-right font-bold text-muted-foreground">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedList.map(({ category, estimatedKg }) => (
                      <tr key={category._id} className="border-t border-border">
                        <td className="px-4 py-3 font-bold">{category.name}</td>
                        <td className="px-4 py-3">{Number(estimatedKg) || 0} kg</td>
                        <td className="px-4 py-3">{formatMoney(category.pricePerKg)} / kg</td>
                        <td className="px-4 py-3 text-right font-bold">
                          {formatMoney((Number(estimatedKg) || 0) * Number(category.pricePerKg || 0))}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-border bg-muted/50">
                      <td colSpan={3} className="px-4 py-3 font-display text-base font-extrabold">
                        Estimated collection fee
                      </td>
                      <td className="px-4 py-3 text-right font-display text-base font-extrabold text-primary">
                        {formatMoney(estimatedFee)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-6 grid gap-x-8 sm:grid-cols-2">
                <DetailRow label="Pickup address" value={pickup.pickupAddress} />
                <DetailRow label="Area" value={selectedArea ? `${selectedArea.name}${selectedArea.city ? `, ${selectedArea.city}` : ""}` : "—"} />
                <DetailRow label="Preferred date" value={formatDate(pickup.preferredDate)} />
                <DetailRow label="Time slot" value={pickup.timeSlot} />
                {pickup.instructions ? <DetailRow label="Instructions" value={pickup.instructions} /> : null}
              </div>
              <p className="mt-5 rounded-2xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                The estimated fee uses current admin-defined pricing. After collection,
                the final fee is calculated from the actual weighed quantities — you pay
                only after collection, through the secure payment gateway.
              </p>
              {step === 5 ? (
                <Button size="lg" className="mt-6 w-full sm:w-auto" onClick={submit} disabled={submitting}>
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                  {submitting ? "Submitting…" : "Submit Collection Request"}
                </Button>
              ) : null}
            </div>
          )}

          {/* Wizard nav */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {step < 5 ? (
              <Button onClick={next} size="lg">
                {step === 4 ? "Continue to Submit" : "Next"} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <span className="text-sm font-semibold text-muted-foreground">
                Estimated fee: <span className="font-extrabold text-primary">{formatMoney(estimatedFee)}</span>
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

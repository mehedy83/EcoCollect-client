"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowLeft, CreditCard, Loader2, XCircle } from "lucide-react";
import { ConfirmDialog, EmptyState, PageHeading } from "@/components/Bits";
import RequestDetails from "@/components/RequestDetails";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/utils";

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function RequestDetailsPage({ params }) {
  const { id } = use(params);
  const [request, setRequest] = useState(undefined);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.getRequest(id);
      setRequest(res?.data || res?.request || res);
    } catch (err) {
      toast.error(err.message);
      setRequest(null);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const cancel = async () => {
    setBusy("cancel");
    try {
      await api.cancelRequest(id);
      toast.success("Request cancelled.");
      setConfirmCancel(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const payNow = async () => {
    setBusy("pay");
    try {
      const res = await api.initiatePayment(id);
      const gatewayUrl = res?.data?.gatewayUrl || res?.gatewayUrl || res?.data?.url || res?.url;
      if (!gatewayUrl) throw new Error("Payment gateway did not return a checkout URL. Please try again.");
      toast.success("Redirecting to the secure payment gateway…");
      window.location.href = gatewayUrl;
    } catch (err) {
      toast.error(err.message);
      setBusy("");
    }
  };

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
        message="This request may not exist, or it may belong to another account."
        action={<Link href="/dashboard/requests" className={buttonVariants()}>Back to My Requests</Link>}
      />
    );
  }

  const canCancel = CANCELLABLE.includes(request.status);
  const canPay = request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID";

  return (
    <div>
      <Link href="/dashboard/requests" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to My Requests
      </Link>
      <PageHeading
        title="Request Details"
        subtitle="Track progress, fees and recycling for this collection."
        action={
          <div className="flex flex-wrap gap-2">
            {canPay ? (
              <Button size="lg" onClick={payNow} disabled={busy === "pay"}>
                {busy === "pay" ? <Loader2 className="h-5 w-5 animate-spin" /> : <CreditCard className="h-5 w-5" />}
                Pay Now {formatMoney(request.finalFee)}
              </Button>
            ) : null}
            {canCancel ? (
              <Button variant="destructive" size="lg" onClick={() => setConfirmCancel(true)}>
                <XCircle className="h-5 w-5" /> Cancel Request
              </Button>
            ) : null}
          </div>
        }
      />

      {canPay ? (
        <Card className="mb-6 border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5">
            <div>
              <p className="font-display text-lg font-bold">Payment due: {formatMoney(request.finalFee)}</p>
              <p className="text-sm text-muted-foreground">
                Your waste has been collected and weighed. Pay securely online to complete this collection.
              </p>
            </div>
            <Button size="lg" onClick={payNow} disabled={busy === "pay"}>
              {busy === "pay" ? <Loader2 className="h-5 w-5 animate-spin" /> : <CreditCard className="h-5 w-5" />}
              Pay Now
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <RequestDetails request={request} />

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={cancel}
        title="Cancel this request?"
        message="The pickup will be cancelled and the assigned operator notified. This cannot be undone."
        confirmLabel="Yes, cancel request"
        loading={busy === "cancel"}
      />
    </div>
  );
}

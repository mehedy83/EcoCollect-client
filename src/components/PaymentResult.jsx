"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { DetailRow } from "./Bits";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney, prettyStatus } from "@/lib/utils";

// Payment result pages never trust the URL: the transaction is verified
// against the server (which verifies with the gateway) before we report
// success. Only a verified PAID payment is shown as successful.
function Result({ kind }) {
  const searchParams = useSearchParams();
  const tranId =
    searchParams.get("tranId") || searchParams.get("tran_id") ||
    searchParams.get("transactionId") || searchParams.get("id");
  const [state, setState] = useState(tranId ? "verifying" : "unverified");
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    if (!tranId) return;
    let cancelled = false;
    api.verifyPayment(tranId)
      .then((res) => {
        if (cancelled) return;
        const data = res?.data || res || {};
        const record = data.payment || data.transaction || data;
        setPayment(record);
        const status = String(record?.status || record?.paymentStatus || data?.status || "").toUpperCase();
        setState(status === "PAID" || status === "SUCCESS" || data?.verified ? "paid" : "unpaid");
      })
      .catch(() => { if (!cancelled) setState("unpaid"); });
    return () => { cancelled = true; };
  }, [tranId]);

  const paid = state === "paid";
  const heading =
    state === "verifying"
      ? "Verifying your payment…"
      : paid
        ? "Payment successful"
        : kind === "cancel"
          ? "Payment cancelled"
          : kind === "fail"
            ? "Payment failed"
            : "Payment not confirmed";

  const message =
    state === "verifying"
      ? "Please wait while we confirm the transaction with the payment gateway."
      : paid
        ? "Your payment has been verified. Your collection request is now marked as paid and will move to recycling."
        : state === "unverified"
          ? "We could not find a transaction reference to verify. If money was deducted, check your payment history — only gateway-verified payments are marked as paid."
          : "This payment has not been verified as successful, so your request remains unpaid. You can safely retry from your request details page.";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="flex flex-col items-center pt-10 text-center">
          {state === "verifying" ? (
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
          ) : paid ? (
            <CheckCircle2 className="h-16 w-16 text-emerald-600" />
          ) : (
            <XCircle className="h-16 w-16 text-red-600" />
          )}
          <h1 className="mt-5 font-display text-3xl font-extrabold">{heading}</h1>
          <p className="mt-3 text-muted-foreground">{message}</p>

          {(tranId || payment) && state !== "verifying" ? (
            <div className="mt-7 w-full text-left">
              {tranId ? <DetailRow label="Transaction ID" value={tranId} /> : null}
              {payment?.requestNumber ? <DetailRow label="Request number" value={payment.requestNumber} /> : null}
              {payment?.amount !== undefined ? <DetailRow label="Amount" value={formatMoney(payment.amount)} /> : null}
              {payment?.method || payment?.paymentMethod ? (
                <DetailRow label="Method" value={payment.method || payment.paymentMethod} />
              ) : null}
              {payment?.status || payment?.paymentStatus ? (
                <DetailRow label="Status" value={prettyStatus(payment.status || payment.paymentStatus)} />
              ) : null}
              {payment?.createdAt || payment?.paidAt ? (
                <DetailRow label="Date" value={formatDateTime(payment.paidAt || payment.createdAt)} />
              ) : null}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap justify-center gap-3 pb-2">
            <Link href="/dashboard/requests" className={buttonVariants({ size: "lg" })}>My Requests</Link>
            <Link href="/dashboard/payments" className={buttonVariants({ variant: "outline", size: "lg" })}>Payment History</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentResult({ kind }) {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-muted-foreground">Loading…</div>}>
      <Result kind={kind} />
    </Suspense>
  );
}

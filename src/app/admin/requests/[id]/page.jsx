"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowLeft, BadgeCheck, Loader2, RefreshCcw, XCircle } from "lucide-react";
import { ConfirmDialog, EmptyState, PageHeading } from "@/components/Bits";
import RequestDetails from "@/components/RequestDetails";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { pickList } from "@/lib/utils";

const REJECTABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];
const REASSIGNABLE = ["APPROVED", "SCHEDULED"];

export default function AdminRequestPage({ params }) {
  const { id } = use(params);
  const [request, setRequest] = useState(undefined);
  const [operators, setOperators] = useState([]);
  const [operatorId, setOperatorId] = useState("");
  const [reason, setReason] = useState("");
  const [confirmReject, setConfirmReject] = useState(false);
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

  useEffect(() => {
    load();
    api.getOperators({ limit: 100 })
      .then((res) => setOperators(pickList(res).filter((o) => o.isActive !== false)))
      .catch(() => setOperators([]));
  }, [load]);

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
        message="This collection request may have been removed."
        action={<Link href="/admin/requests" className={buttonVariants()}>Back to Requests</Link>}
      />
    );
  }

  const approve = async () => {
    if (!operatorId) return toast.error("Select an operator to assign.");
    setBusy("approve");
    try {
      await api.approveRequest(id, operatorId);
      toast.success("Request approved and operator assigned. Customer and operator notified.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const reassign = async () => {
    if (!operatorId) return toast.error("Select the new operator.");
    setBusy("reassign");
    try {
      await api.reassignRequest(id, operatorId);
      toast.success("Operator reassigned.");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const reject = async () => {
    if (!reason.trim()) return toast.error("A rejection reason is required.");
    setBusy("reject");
    try {
      await api.rejectRequest(id, reason.trim());
      toast.success("Request rejected. The customer has been notified.");
      setConfirmReject(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const operatorSelect = (
    <div className="space-y-2">
      <Label htmlFor="operator">Select active operator *</Label>
      <Select id="operator" value={operatorId} onChange={(e) => setOperatorId(e.target.value)}>
        <option value="">Choose an operator</option>
        {operators.map((o) => (
          <option key={o._id} value={o._id}>
            {o.name} — {o.email}
          </option>
        ))}
      </Select>
      {operators.length === 0 ? (
        <p className="text-xs font-semibold text-amber-600">
          No active operators found. Create one from Manage Operators first.
        </p>
      ) : null}
    </div>
  );

  return (
    <div>
      <Link href="/admin/requests" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Collection Requests
      </Link>
      <PageHeading title="Request Review" subtitle="Approve and assign, reassign, or reject this collection." />

      <RequestDetails request={request} showCustomer>
        {request.status === "REQUESTED" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BadgeCheck className="h-5 w-5 text-primary" /> Approve &amp; Assign Operator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {operatorSelect}
              <Button size="lg" onClick={approve} disabled={busy !== ""}>
                {busy === "approve" ? <Loader2 className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />}
                Approve Request
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {REASSIGNABLE.includes(request.status) ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <RefreshCcw className="h-5 w-5 text-primary" /> Reassign Operator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Currently assigned to <strong>{request.operatorName || "—"}</strong>. Reassignment is
                possible before collection starts.
              </p>
              {operatorSelect}
              <Button size="lg" variant="outline" onClick={reassign} disabled={busy !== ""}>
                {busy === "reassign" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
                Reassign Operator
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {REJECTABLE.includes(request.status) ? (
          <Card className="border-red-200 dark:border-red-900">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-red-700 dark:text-red-300">
                <XCircle className="h-5 w-5" /> Reject Request
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Rejection reason *</Label>
                <Textarea
                  id="reason"
                  placeholder="Explain why this request cannot be collected…"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
              <Button
                variant="destructive" size="lg"
                onClick={() => {
                  if (!reason.trim()) return toast.error("A rejection reason is required.");
                  setConfirmReject(true);
                }}
                disabled={busy !== ""}
              >
                <XCircle className="h-4 w-4" /> Reject Request
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </RequestDetails>

      <ConfirmDialog
        open={confirmReject}
        onClose={() => setConfirmReject(false)}
        onConfirm={reject}
        title="Reject this request?"
        message={`The customer will be notified with your reason: "${reason.trim()}"`}
        confirmLabel="Yes, reject"
        loading={busy === "reject"}
      />
    </div>
  );
}

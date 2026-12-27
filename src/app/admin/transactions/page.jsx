"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search } from "lucide-react";
import { DetailRow, EmptyState, PageHeading, Pagination, StatusBadge, TableSkeleton } from "@/components/Bits";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { PAYMENT_STATUSES, formatDateTime, formatMoney, pickList, pickPagination, prettyStatus } from "@/lib/utils";

export default function AdminTransactionsPage() {
  const [rows, setRows] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setRows(null);
    try {
      const res = await api.getTransactions({
        search: search.trim() || undefined,
        status: status || undefined,
        page,
        limit: 10,
      });
      setRows(pickList(res));
      setPagination(pickPagination(res, page));
    } catch (err) {
      toast.error(err.message);
      setRows([]);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const totalPaid = (rows || [])
    .filter((t) => String(t.status || t.paymentStatus).toUpperCase() === "PAID")
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);

  return (
    <div>
      <PageHeading
        title="Transactions"
        subtitle={`All gateway payment records. Paid on this page: ${formatMoney(totalPaid)}.`}
      />
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by transaction ID, request or customer…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-10"
            aria-label="Search transactions"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          aria-label="Filter by payment status"
          className="md:w-48"
        >
          <option value="">All statuses</option>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{prettyStatus(s)}</option>)}
        </Select>
      </div>

      {rows === null ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState title="No transactions found" message="Verified, failed and pending payments will appear here." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((t) => (
                <TableRow key={t._id || t.tranId}>
                  <TableCell className="font-bold">{t.requestNumber || t.requestId || "—"}</TableCell>
                  <TableCell>
                    <span className="block font-semibold">{t.customerName || "—"}</span>
                    <span className="block text-xs text-muted-foreground">{t.customerEmail || ""}</span>
                  </TableCell>
                  <TableCell className="max-w-44 truncate">{t.tranId || t.transactionId || t._id}</TableCell>
                  <TableCell className="font-bold">{formatMoney(t.amount)}</TableCell>
                  <TableCell>{t.method || t.paymentMethod || t.gateway || "SSLCommerz"}</TableCell>
                  <TableCell>{formatDateTime(t.paidAt || t.createdAt)}</TableCell>
                  <TableCell><StatusBadge status={t.status || t.paymentStatus} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setSelected(t)}>Details</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={pagination.page || page} totalPages={pagination.totalPages} onPage={setPage} />
        </>
      )}

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Transaction Details"
        description={selected?.requestNumber ? `Request ${selected.requestNumber}` : ""}
      >
        {selected ? (
          <div>
            <DetailRow label="Request number" value={selected.requestNumber || selected.requestId || "—"} />
            <DetailRow label="Customer" value={selected.customerName || "—"} />
            <DetailRow label="Customer email" value={selected.customerEmail || "—"} />
            <DetailRow label="Transaction ID" value={selected.tranId || selected.transactionId || selected._id} />
            <DetailRow label="Amount" value={formatMoney(selected.amount)} />
            <DetailRow label="Method" value={selected.method || selected.paymentMethod || selected.gateway || "SSLCommerz"} />
            <DetailRow label="Date" value={formatDateTime(selected.paidAt || selected.createdAt)} />
            <div className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
              <span className="font-semibold text-muted-foreground">Status</span>
              <StatusBadge status={selected.status || selected.paymentStatus} />
            </div>
            {selected.bankTranId ? <DetailRow label="Bank transaction" value={selected.bankTranId} /> : null}
            {selected.cardType ? <DetailRow label="Card / wallet" value={selected.cardType} /> : null}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}

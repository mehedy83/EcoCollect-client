"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { DetailRow, EmptyState, PageHeading, Pagination, StatusBadge, TableSkeleton } from "@/components/Bits";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney, pickList, pickPagination } from "@/lib/utils";

export default function PaymentsPage() {
  const [rows, setRows] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setRows(null);
    api.getMyPayments({ page, limit: 10 })
      .then((res) => {
        setRows(pickList(res));
        setPagination(pickPagination(res, page));
      })
      .catch((err) => {
        toast.error(err.message);
        setRows([]);
      });
  }, [page]);

  return (
    <div>
      <PageHeading title="Payment History" subtitle="All collection-fee payments from your account." />
      {rows === null ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No payments yet"
          message="When you pay a collection fee, the transaction will appear here."
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => (
                <TableRow key={p._id || p.tranId}>
                  <TableCell className="font-bold">{p.requestNumber || p.requestId || "—"}</TableCell>
                  <TableCell className="max-w-44 truncate">{p.tranId || p.transactionId || p._id}</TableCell>
                  <TableCell className="font-bold">{formatMoney(p.amount)}</TableCell>
                  <TableCell>{p.method || p.paymentMethod || p.gateway || "SSLCommerz"}</TableCell>
                  <TableCell>{formatDateTime(p.paidAt || p.createdAt)}</TableCell>
                  <TableCell><StatusBadge status={p.status || p.paymentStatus} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setSelected(p)}>View Details</Button>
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
        title="Payment Details"
        description={selected?.requestNumber ? `Request ${selected.requestNumber}` : ""}
      >
        {selected ? (
          <div>
            <DetailRow label="Request number" value={selected.requestNumber || selected.requestId || "—"} />
            <DetailRow label="Transaction ID" value={selected.tranId || selected.transactionId || selected._id} />
            <DetailRow label="Amount" value={formatMoney(selected.amount)} />
            <DetailRow label="Payment method" value={selected.method || selected.paymentMethod || selected.gateway || "SSLCommerz"} />
            <DetailRow label="Payment date" value={formatDateTime(selected.paidAt || selected.createdAt)} />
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

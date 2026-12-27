"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Search } from "lucide-react";
import { EmptyState, Pagination, StatusBadge, TableSkeleton } from "./Bits";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PAYMENT_STATUSES, REQUEST_STATUSES, formatDate, formatKg, formatMoney, pickList, pickPagination, prettyStatus } from "@/lib/utils";

// Shared searchable / filterable / sortable / paginated request table.
// `fetcher(params)` returns the API response; `detailHref(request)` links rows.
export default function RequestList({
  fetcher,
  detailHref,
  showCustomer = false,
  showPaymentFilter = false,
  emptyTitle = "No requests found",
  emptyMessage = "Try adjusting your search or filters.",
  extraAction,
}) {
  const [rows, setRows] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setRows(null);
    try {
      const res = await fetcher({
        search: search.trim() || undefined,
        status: status || undefined,
        paymentStatus: paymentStatus || undefined,
        sort,
        page,
        limit: 10,
      });
      setRows(pickList(res));
      setPagination(pickPagination(res, page));
    } catch (err) {
      toast.error(err.message);
      setRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, paymentStatus, sort, page]);

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const resetPage = (fn) => (e) => { fn(e.target.value); setPage(1); };

  return (
    <div>
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={showCustomer ? "Search by request number or customer…" : "Search by request number…"}
            value={search}
            onChange={resetPage(setSearch)}
            className="pl-10"
            aria-label="Search requests"
          />
        </div>
        <Select value={status} onChange={resetPage(setStatus)} aria-label="Filter by status" className="md:w-52">
          <option value="">All statuses</option>
          {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{prettyStatus(s)}</option>)}
        </Select>
        {showPaymentFilter ? (
          <Select value={paymentStatus} onChange={resetPage(setPaymentStatus)} aria-label="Filter by payment status" className="md:w-48">
            <option value="">All payments</option>
            {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{prettyStatus(s)}</option>)}
          </Select>
        ) : null}
        <Select value={sort} onChange={resetPage(setSort)} aria-label="Sort requests" className="md:w-44">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </Select>
      </div>

      {rows === null ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState title={emptyTitle} message={emptyMessage} action={extraAction} />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                {showCustomer ? <TableHead>Customer</TableHead> : null}
                <TableHead>Categories</TableHead>
                <TableHead>Pickup</TableHead>
                <TableHead>Weight</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const estKg = (r.items || []).reduce((s, i) => s + (Number(i.estimatedKg) || 0), 0);
                const actKg = (r.items || []).reduce((s, i) => s + (Number(i.actualKg) || 0), 0);
                return (
                  <TableRow key={r._id}>
                    <TableCell>
                      <span className="block font-bold">{r.requestNumber || r._id}</span>
                      <span className="block text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                    </TableCell>
                    {showCustomer ? (
                      <TableCell>
                        <span className="block font-semibold">{r.customerName || "—"}</span>
                        <span className="block text-xs text-muted-foreground">{r.customerEmail || r.customerPhone || ""}</span>
                      </TableCell>
                    ) : null}
                    <TableCell className="max-w-44">
                      <span className="line-clamp-2">
                        {(r.items || []).map((i) => i.categoryName).filter(Boolean).join(", ") || "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="block">{formatDate(r.scheduledDate || r.preferredDate)}</span>
                      <span className="block max-w-44 truncate text-xs text-muted-foreground">
                        {r.areaName || r.city || r.pickupAddress || ""}
                      </span>
                    </TableCell>
                    <TableCell>{actKg > 0 ? formatKg(actKg) : `~${formatKg(estKg)}`}</TableCell>
                    <TableCell className="font-bold">{formatMoney(r.finalFee ?? r.estimatedFee)}</TableCell>
                    <TableCell><StatusBadge status={r.status} /></TableCell>
                    <TableCell><StatusBadge status={r.paymentStatus} /></TableCell>
                    <TableCell className="text-right">
                      <Link href={detailHref(r)} className="font-bold text-primary hover:underline">
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <Pagination page={pagination.page || page} totalPages={pagination.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}

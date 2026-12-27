"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDialog, DetailRow, EmptyState, PageHeading, Pagination, StatusBadge, TableSkeleton } from "@/components/Bits";
import ImageUpload from "@/components/ImageUpload";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDate, formatKg, pick, pickList, pickPagination } from "@/lib/utils";

export default function AdminOperatorsPage() {
  const [rows, setRows] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const load = useCallback(async () => {
    setRows(null);
    try {
      const res = await api.getOperators({ search: search.trim() || undefined, page, limit: 10 });
      setRows(pickList(res));
      setPagination(pickPagination(res, page));
    } catch (err) {
      toast.error(err.message);
      setRows([]);
    }
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", email: "", phone: "", password: "", image: "", isActive: true });
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || "", email: row.email || "", phone: row.phone || "",
      password: "", image: row.image || "", isActive: row.isActive !== false,
    });
    setFormOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      return toast.error("Full name, email and phone number are required.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return toast.error("Please enter a valid email address.");
    }
    if (!editing && (!form.password || form.password.length < 8)) {
      return toast.error("Temporary password must be at least 8 characters.");
    }
    setSaving(true);
    try {
      if (editing) {
        await api.updateOperator(editing._id, {
          name: form.name.trim(),
          phone: form.phone.trim(),
          ...(form.image ? { image: form.image } : {}),
          isActive: !!form.isActive,
        });
        toast.success("Operator updated.");
      } else {
        await api.createOperator({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          ...(form.image ? { image: form.image } : {}),
        });
        toast.success("Operator account created. Share the temporary password securely.");
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    const next = row.isActive === false;
    try {
      await api.updateOperator(row._id, { isActive: next });
      toast.success(`Operator ${next ? "activated" : "deactivated"}.`);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.deleteOperator(deleting._id);
      toast.success("Operator deleted.");
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteBusy(false);
    }
  };

  const openDetails = async (row) => {
    setDetails(row);
    setDetailsLoading(true);
    try {
      const res = await api.getOperator(row._id);
      const data = res?.data || res?.operator || res || {};
      setDetails({ ...row, ...data, stats: data.stats || data.statistics || row.stats });
    } catch {
      // Fall back to the list row data.
    } finally {
      setDetailsLoading(false);
    }
  };

  const stats = details?.stats || details || {};

  return (
    <div>
      <PageHeading
        title="Manage Operators"
        subtitle="Only admins can create operator accounts."
        action={
          <Button size="lg" onClick={openCreate}>
            <Plus className="h-5 w-5" /> Add Operator
          </Button>
        }
      />

      <div className="relative mb-5 max-w-xl">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search operators by name or email…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="pl-10"
          aria-label="Search operators"
        />
      </div>

      {rows === null ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No operators yet"
          message="Create the first operator account so requests can be assigned."
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Operator</Button>}
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Operator</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead>Completed</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id}>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      {row.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={row.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                          {(row.name || row.email || "O").charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span>
                        <span className="block font-bold">{row.name}</span>
                        <span className="block text-xs text-muted-foreground">{row.email}</span>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>{row.phone || "—"}</TableCell>
                  <TableCell>{pick(row, ["assignedRequests", "totalAssigned", "totalRequests"], "—")}</TableCell>
                  <TableCell>{pick(row, ["completedRequests", "completed"], "—")}</TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => toggleActive(row)}
                      title="Click to activate / deactivate"
                      aria-label={`Toggle active status for ${row.name}`}
                    >
                      <StatusBadge status={row.isActive === false ? "INACTIVE" : "ACTIVE"} />
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => openDetails(row)}>
                        <Eye className="h-3.5 w-3.5" /> Details
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => setDeleting(row)}>
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={pagination.page || page} totalPages={pagination.totalPages} onPage={setPage} />
        </>
      )}

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Operator" : "Create Operator Account"}
        description={editing ? "" : "The operator logs in with this email and temporary password."}
        className="max-w-2xl"
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="op-name">Full name *</Label>
              <Input id="op-name" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Operator full name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="op-phone">Phone number *</Label>
              <Input id="op-phone" type="tel" value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880 1XXX-XXXXXX" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="op-email">Email address *</Label>
              <Input
                id="op-email" type="email" value={form.email || ""} disabled={!!editing}
                onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="operator@ecocollect.com.bd"
              />
            </div>
            {!editing ? (
              <div className="space-y-2">
                <Label htmlFor="op-password">Temporary password *</Label>
                <Input
                  id="op-password" type="password" value={form.password || ""}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 8 characters" autoComplete="new-password"
                />
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-between self-end rounded-2xl border border-border px-4 py-3">
                <span className="text-sm font-bold">Active account</span>
                <input
                  type="checkbox" checked={!!form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-5 w-5 accent-emerald-600"
                />
              </label>
            )}
          </div>
          <ImageUpload label="Operator profile image" value={form.image || ""} onChange={(image) => setForm({ ...form, image })} />
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving…" : editing ? "Save Changes" : "Create Operator"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={!!details}
        onClose={() => setDetails(null)}
        title={details?.name || "Operator details"}
        description={details?.email || ""}
      >
        {details ? (
          <div>
            {detailsLoading ? <p className="mb-3 text-sm text-muted-foreground">Loading latest statistics…</p> : null}
            <DetailRow label="Phone" value={details.phone || "—"} />
            <div className="flex flex-wrap justify-between gap-2 border-b border-border py-2.5 text-sm">
              <span className="font-semibold text-muted-foreground">Status</span>
              <StatusBadge status={details.isActive === false ? "INACTIVE" : "ACTIVE"} />
            </div>
            <DetailRow label="Joined" value={formatDate(details.createdAt)} />
            <DetailRow label="Assigned requests" value={pick(stats, ["assignedRequests", "totalAssigned", "totalRequests"], "—")} />
            <DetailRow label="Scheduled pickups" value={pick(stats, ["scheduledPickups", "scheduled"], "—")} />
            <DetailRow label="Collected requests" value={pick(stats, ["collectedRequests", "collected"], "—")} />
            <DetailRow label="Completed requests" value={pick(stats, ["completedRequests", "completed"], "—")} />
            <DetailRow
              label="Total waste collected"
              value={formatKg(pick(stats, ["totalCollectedWeight", "totalWasteCollected"], null))}
            />
            {Array.isArray(details.assignedRequests) && details.assignedRequests.length ? (
              <div className="mt-4">
                <p className="mb-2 font-display text-base font-bold">Recent assigned requests</p>
                <ul className="space-y-2 text-sm">
                  {details.assignedRequests.slice(0, 5).map((r) => (
                    <li key={r._id} className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3.5 py-2.5">
                      <span className="font-bold">{r.requestNumber || r._id}</span>
                      <StatusBadge status={r.status} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete this operator?"
        message={
          deleting
            ? `"${deleting.name}" will be removed. Operators with collection records should be deactivated instead — the server may refuse deletion.`
            : ""
        }
        confirmLabel="Yes, delete"
        loading={deleteBusy}
      />
    </div>
  );
}

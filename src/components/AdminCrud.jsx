"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDialog, EmptyState, PageHeading, Pagination, StatusBadge, TableSkeleton } from "./Bits";
import ImageUpload from "./ImageUpload";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pickList, pickPagination } from "@/lib/utils";

// Generic admin CRUD table + form.
// fields: [{ key, label, type: text|number|textarea|image|toggle, required, placeholder, step }]
// columns: [{ label, render(row) }]
export default function AdminCrud({
  title,
  subtitle,
  entityLabel,
  fields,
  columns,
  fetchList,
  createItem,
  updateItem,
  deleteItem,
  statusFilter = true,
}) {
  const [rows, setRows] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setRows(null);
    try {
      const res = await fetchList({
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const blankForm = () => {
    const init = {};
    fields.forEach((f) => {
      init[f.key] = f.type === "toggle" ? true : "";
    });
    return init;
  };

  const openCreate = () => {
    setEditing(null);
    setForm(blankForm());
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    const init = {};
    fields.forEach((f) => {
      const v = row[f.key];
      init[f.key] =
        f.type === "toggle"
          ? v !== false
          : Array.isArray(v)
            ? v.join(", ")
            : v ?? "";
    });
    setForm(init);
    setFormOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = {};
    for (const f of fields) {
      const v = form[f.key];
      if (f.required && (v === "" || v === undefined || v === null)) {
        return toast.error(`${f.label} is required.`);
      }
      if (f.type === "number") {
        if (v !== "" && (Number.isNaN(Number(v)) || Number(v) < 0)) {
          return toast.error(`${f.label} must be a valid non-negative number.`);
        }
        body[f.key] = v === "" ? undefined : Number(v);
      } else if (f.type === "toggle") {
        body[f.key] = !!v;
      } else if (f.type === "csv") {
        body[f.key] = String(v || "").split(",").map((s) => s.trim()).filter(Boolean);
      } else {
        body[f.key] = typeof v === "string" ? v.trim() : v;
        if (body[f.key] === "" && !f.required) delete body[f.key];
      }
    }
    setSaving(true);
    try {
      if (editing) {
        await updateItem(editing._id, body);
        toast.success(`${entityLabel} updated.`);
      } else {
        await createItem(body);
        toast.success(`${entityLabel} created.`);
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
      await updateItem(row._id, { isActive: next });
      toast.success(`${entityLabel} ${next ? "activated" : "deactivated"}.`);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await deleteItem(deleting._id);
      toast.success(`${entityLabel} deleted.`);
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <PageHeading
        title={title}
        subtitle={subtitle}
        action={
          <Button size="lg" onClick={openCreate}>
            <Plus className="h-5 w-5" /> Add {entityLabel}
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={`Search ${entityLabel.toLowerCase()}s…`}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-10"
            aria-label={`Search ${entityLabel}s`}
          />
        </div>
        {statusFilter ? (
          <Select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            aria-label="Filter by status"
            className="md:w-48"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        ) : null}
      </div>

      {rows === null ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          title={`No ${entityLabel.toLowerCase()}s found`}
          message={`Add your first ${entityLabel.toLowerCase()} to get started.`}
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Add {entityLabel}</Button>}
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => <TableHead key={c.label}>{c.label}</TableHead>)}
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id}>
                  {columns.map((c) => (
                    <TableCell key={c.label}>{c.render(row)}</TableCell>
                  ))}
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => toggleActive(row)}
                      title="Click to toggle active status"
                      aria-label={`Toggle active status for ${row.name || entityLabel}`}
                    >
                      <StatusBadge status={row.isActive === false ? "INACTIVE" : "ACTIVE"} />
                    </button>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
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
        title={editing ? `Edit ${entityLabel}` : `Add ${entityLabel}`}
        className="max-w-2xl"
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          {fields.map((f) => {
            if (f.type === "image") {
              return (
                <ImageUpload
                  key={f.key}
                  label={f.label}
                  required={f.required}
                  value={form[f.key] || ""}
                  onChange={(url) => setForm({ ...form, [f.key]: url })}
                />
              );
            }
            if (f.type === "toggle") {
              return (
                <label key={f.key} className="flex cursor-pointer items-center justify-between rounded-2xl border border-border px-4 py-3">
                  <span className="text-sm font-bold">{f.label}</span>
                  <input
                    type="checkbox"
                    checked={!!form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                    className="h-5 w-5 accent-emerald-600"
                  />
                </label>
              );
            }
            return (
              <div key={f.key} className="space-y-2">
                <Label htmlFor={`field-${f.key}`}>
                  {f.label} {f.required ? <span className="text-red-600">*</span> : null}
                </Label>
                {f.type === "textarea" ? (
                  <Textarea
                    id={`field-${f.key}`}
                    placeholder={f.placeholder}
                    value={form[f.key] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                ) : (
                  <Input
                    id={`field-${f.key}`}
                    type={f.type === "number" ? "number" : "text"}
                    min={f.type === "number" ? "0" : undefined}
                    step={f.step}
                    inputMode={f.type === "number" ? "decimal" : undefined}
                    placeholder={f.placeholder}
                    value={form[f.key] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                )}
                {f.hint ? <p className="text-xs text-muted-foreground">{f.hint}</p> : null}
              </div>
            );
          })}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving…" : editing ? "Save Changes" : `Create ${entityLabel}`}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Delete this ${entityLabel.toLowerCase()}?`}
        message={
          deleting
            ? `"${deleting.name || entityLabel}" will be removed. If it is already used in collection records, deactivate it instead — the server may refuse deletion.`
            : ""
        }
        confirmLabel="Yes, delete"
        loading={deleteBusy}
      />
    </div>
  );
}

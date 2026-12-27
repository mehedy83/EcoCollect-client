import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => twMerge(clsx(inputs));

export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? String(value)
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? String(value)
    : d.toLocaleString("en-GB", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
      });
};

// Collection fees are charged in BDT (SSLCommerz).
export const formatMoney = (value) =>
  `৳${Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatKg = (value) =>
  value === undefined || value === null || value === "" ? "—" : `${Number(value).toLocaleString()} kg`;

// Dashboard endpoints may nest stats under overview/stats/data — normalize.
export const pickStats = (data) =>
  data?.overview || data?.stats || data?.dashboard || data?.data || data || {};

export const pick = (obj, keys, fallback = 0) => {
  for (const k of keys) if (obj?.[k] !== undefined && obj?.[k] !== null) return obj[k];
  return fallback;
};

// Lists arrive as { success, data: [], pagination } — normalize defensively.
export const pickList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  for (const k of ["items", "requests", "categories", "areas", "operators", "transactions", "payments", "notifications", "centers", "recyclingCenters", "results"]) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  return [];
};

export const pickPagination = (res, fallbackPage = 1) =>
  res?.pagination || res?.data?.pagination || { page: fallbackPage, totalPages: 1, total: pickList(res).length };

// Normalize chart series: accepts [{label/name/month/status/category, value/count/total/...}],
// a plain object map { REQUESTED: 3 }, or nested under the given keys.
export const chartSeries = (source, keys = [], valueKeys = ["value", "count", "total", "amount", "requests", "revenue", "weight", "kg"]) => {
  let raw = source;
  if (raw && !Array.isArray(raw) && typeof raw === "object") {
    for (const k of keys) {
      if (raw[k] !== undefined) { raw = raw[k]; break; }
    }
  }
  if (!raw) return [];
  if (!Array.isArray(raw) && typeof raw === "object") {
    return Object.entries(raw).map(([name, value]) => ({
      name: prettyStatus(name),
      value: Number(value) || 0,
    }));
  }
  if (!Array.isArray(raw)) return [];
  return raw.map((row) => {
    if (typeof row !== "object" || row === null) return { name: String(row), value: 0 };
    const name =
      row.name ?? row.label ?? row.month ?? row.status ?? row.category ?? row.categoryName ??
      row._id ?? row.date ?? "—";
    let value = 0;
    for (const vk of valueKeys) {
      if (row[vk] !== undefined && row[vk] !== null) { value = Number(row[vk]) || 0; break; }
    }
    return { ...row, name: prettyStatus(String(name)), value };
  });
};

export const prettyStatus = (status) =>
  String(status || "—")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const REQUEST_STATUSES = [
  "REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT",
  "PAID", "COMPLETED", "REJECTED", "CANCELLED",
];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"];

export const TIME_SLOTS = [
  "8:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 2:00 PM",
  "2:00 PM - 4:00 PM",
  "4:00 PM - 6:00 PM",
];

export const dashboardPathForRole = (role) =>
  role === "admin" ? "/admin/dashboard" : role === "operator" ? "/operator/dashboard" : "/dashboard";

export const profilePathForRole = (role) =>
  role === "customer" || !role ? "/dashboard/profile" : "/profile";

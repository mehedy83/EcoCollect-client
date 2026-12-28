"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn, formatDateTime, pickList } from "@/lib/utils";

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const router = useRouter();
  const { data: session } = useSession();
  const role = session?.user?.role || "customer";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getNotifications();
      setItems(pickList(res));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const unread = items.filter((n) => !n.isRead && !n.read).length;

  const markRead = async (n) => {
    if (n.isRead || n.read) return;
    setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
    try { await api.markNotificationRead(n._id); } catch { /* keep optimistic state */ }
  };

  const markAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    try {
      await api.markAllNotificationsRead();
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(err.message);
      load();
    }
  };

  const openItem = (n) => {
    markRead(n);
    // Route to the request page for the viewer's own role; sending an
    // admin/operator to the customer route bounces them to /access-denied.
    const base =
      role === "admin"
        ? "/admin/requests"
        : role === "operator"
          ? "/operator/requests"
          : "/dashboard/requests";
    const link = n.link || (n.requestId ? `${base}/${n.requestId}` : null);
    if (link) {
      setOpen(false);
      router.push(link);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="ghost" size="icon" aria-label="Notifications"
        onClick={() => { setOpen((v) => !v); if (!open) load(); }}
        className="relative"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </Button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="font-display text-base font-bold">Notifications</p>
            <button type="button" onClick={markAll} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
              <CheckCheck className="h-4 w-4" /> Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Loading…</p>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">No notifications yet.</p>
            ) : (
              items.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => openItem(n)}
                  className={cn(
                    "block w-full border-b border-border px-4 py-3 text-left last:border-0 hover:bg-muted/60",
                    !(n.isRead || n.read) && "bg-emerald-50 dark:bg-emerald-950/40"
                  )}
                >
                  <span className="flex items-start gap-2">
                    {!(n.isRead || n.read) ? <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" /> : null}
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{n.title || "Notification"}</span>
                      <span className="block text-sm text-muted-foreground">{n.message}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</span>
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

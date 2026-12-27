"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import ImageUpload from "./ImageUpload";
import { PageHeading, StatusBadge } from "./Bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { prettyStatus } from "@/lib/utils";

export default function ProfileForm() {
  const { data: session } = useSession();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getProfile()
      .then((res) => {
        const p = res?.data || res?.profile || res || {};
        setForm({
          name: p.name || session?.user?.name || "",
          email: p.email || session?.user?.email || "",
          phone: p.phone || session?.user?.phone || "",
          image: p.image || session?.user?.image || "",
          role: p.role || session?.user?.role || "customer",
          isActive: p.isActive ?? session?.user?.isActive,
        });
      })
      .catch(() => {
        const u = session?.user || {};
        setForm({
          name: u.name || "", email: u.email || "", phone: u.phone || "",
          image: u.image || "", role: u.role || "customer", isActive: u.isActive,
        });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required.");
    if (form.phone && !/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) {
      return toast.error("Please enter a valid phone number.");
    }
    setSaving(true);
    try {
      await api.updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        image: form.image || undefined,
      });
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const initial = (form.name || form.email || "U").trim().charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title="My Profile" subtitle="View and update your EcoCollect account information." />
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-4">
            {form.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.image} alt="" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
                {initial}
              </span>
            )}
            <div>
              <CardTitle className="text-2xl">{form.name || "EcoCollect user"}</CardTitle>
              <p className="text-sm text-muted-foreground">{form.email}</p>
              <div className="mt-1.5 flex gap-2">
                <StatusBadge status={(form.role || "customer").toUpperCase()} />
                {form.isActive === false ? <StatusBadge status="INACTIVE" /> : <StatusBadge status="ACTIVE" />}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <Input id="profile-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone number</Label>
                <Input id="profile-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880 1XXX-XXXXXX" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-email">Email address</Label>
                <Input id="profile-email" value={form.email} disabled />
                <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-role">Role</Label>
                <Input id="profile-role" value={prettyStatus(form.role)} disabled />
                <p className="text-xs text-muted-foreground">Roles are managed by EcoCollect admins.</p>
              </div>
            </div>
            <ImageUpload
              label="Profile image"
              value={form.image}
              onChange={(image) => setForm({ ...form, image })}
            />
            <Button type="submit" size="lg" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

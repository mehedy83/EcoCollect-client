"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import AuthShell, { GoogleButton } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, useSession } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in (including returning from Google) → role dashboard.
  useEffect(() => {
    if (!isPending && session?.user) {
      if (searchParams.get("google")) toast.success("Welcome back to EcoCollect!");
      router.replace(dashboardPathForRole(session.user.role));
    }
  }, [isPending, session, router, searchParams]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Email and password are required.");
      return;
    }
    setLoading(true);
    try {
      const { data, error: err } = await signIn.email({
        email: form.email.trim(),
        password: form.password,
      });
      if (err) throw new Error(err.message || "Login failed. Check your email and password.");
      toast.success("Welcome back to EcoCollect!");
      router.push(dashboardPathForRole(data?.user?.role));
      router.refresh();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your waste collection requests.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email" type="email" autoComplete="email" placeholder="you@example.com"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password" type="password" autoComplete="current-password" placeholder="Your password"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required
          />
        </div>
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? "Logging in…" : "Login"}
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-bold text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton onError={(msg) => { setError(msg); toast.error(msg); }} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to EcoCollect?{" "}
        <Link href="/register" className="font-bold text-primary hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="px-4 py-20 text-center text-muted-foreground">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}

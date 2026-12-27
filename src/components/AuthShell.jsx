"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Logo from "./Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { signIn } from "@/lib/auth-client";
import { IMAGES } from "@/lib/constants";

export function GoogleButton({ onError }) {
  const [loading, setLoading] = useState(false);
  const google = async () => {
    setLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/login?google=1`,
      });
      if (error) throw new Error(error.message || "Google sign-in failed.");
    } catch (err) {
      setLoading(false);
      onError?.(err.message || "Google sign-in failed. Please try again.");
    }
  };
  return (
    <Button type="button" variant="outline" className="w-full" onClick={google} disabled={loading}>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
          <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
          <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
        </svg>
      )}
      Continue with Google
    </Button>
  );
}

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden rounded-3xl lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMAGES.awareness} alt="Hands holding a young plant" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/25 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-8 text-white">
          <h2 className="font-display text-3xl font-extrabold">Cleaner streets, greener tomorrow.</h2>
          <p className="mt-2 max-w-md text-sm text-emerald-100">
            Join EcoCollect to request scheduled waste pickups and track exactly how
            much of your waste gets recycled.
          </p>
        </div>
      </div>
      <Card className="self-center">
        <CardContent className="pt-8">
          <div className="flex justify-center"><Logo href={null} /></div>
          <h1 className="mt-5 text-center font-display text-3xl font-extrabold">{title}</h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </CardContent>
      </Card>
    </div>
  );
}

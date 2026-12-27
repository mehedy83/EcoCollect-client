"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { CardSkeletonGrid } from "@/components/ui/skeleton";

// Waits for the session check before redirecting, so a logged-in user
// reloading a private route is not bounced to Login. Wrong role goes to
// /access-denied (which links back to their own dashboard).
export default function Guard({ children, roles }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;
  const allowed = !roles || (user && roles.includes(user.role || "customer"));

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace("/login");
    else if (!allowed) router.replace("/access-denied");
  }, [isPending, user, allowed, router]);

  if (isPending || !user || !allowed) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <CardSkeletonGrid count={3} />
      </div>
    );
  }
  return children;
}

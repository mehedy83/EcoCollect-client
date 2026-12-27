"use client";

import Link from "next/link";
import ErrorState from "@/components/ErrorState";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/utils";

export default function AccessDeniedPage() {
  const { data: session } = useSession();
  const user = session?.user;
  return (
    <ErrorState
      code="403"
      title="Access denied"
      message="Your account role does not have permission to open that dashboard. Each EcoCollect role has its own workspace."
      primaryHref={user ? dashboardPathForRole(user.role) : "/login"}
      primaryLabel={user ? "Go to my dashboard" : "Go to Login"}
      secondary={
        <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Go to Home
        </Link>
      }
    />
  );
}

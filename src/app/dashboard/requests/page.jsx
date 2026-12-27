"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { PageHeading } from "@/components/Bits";
import RequestList from "@/components/RequestList";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function MyRequestsPage() {
  return (
    <div>
      <PageHeading
        title="My Collection Requests"
        subtitle="Search, filter and track every pickup you have requested."
        action={
          <Link href="/dashboard/request-pickup" className={buttonVariants({ size: "lg" })}>
            <PlusCircle className="h-5 w-5" /> Request Pickup
          </Link>
        }
      />
      <RequestList
        fetcher={(params) => api.getMyRequests(params)}
        detailHref={(r) => `/dashboard/requests/${r._id}`}
        emptyTitle="No collection requests yet"
        emptyMessage="Request your first waste pickup and track it here."
        extraAction={<Link href="/dashboard/request-pickup" className={buttonVariants()}>Request Pickup</Link>}
      />
    </div>
  );
}

"use client";

import { PageHeading } from "@/components/Bits";
import RequestList from "@/components/RequestList";
import { api } from "@/lib/api";

export default function OperatorRequestsPage() {
  return (
    <div>
      <PageHeading
        title="My Assigned Requests"
        subtitle="Only requests assigned to you by the admin are shown here."
      />
      <RequestList
        fetcher={(params) => api.getOperatorRequests(params)}
        detailHref={(r) => `/operator/requests/${r._id}`}
        showCustomer
        emptyTitle="No assigned requests"
        emptyMessage="New assignments from the admin will appear here."
      />
    </div>
  );
}

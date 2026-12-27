"use client";

import { PageHeading } from "@/components/Bits";
import RequestList from "@/components/RequestList";
import { api } from "@/lib/api";

export default function AdminRequestsPage() {
  return (
    <div>
      <PageHeading
        title="Manage Collection Requests"
        subtitle="Review, approve, assign operators, reject or reassign requests."
      />
      <RequestList
        fetcher={(params) => api.getAdminRequests(params)}
        detailHref={(r) => `/admin/requests/${r._id}`}
        showCustomer
        showPaymentFilter
        emptyTitle="No collection requests"
        emptyMessage="Customer requests will appear here for review."
      />
    </div>
  );
}

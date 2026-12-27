"use client";

import AdminCrud from "@/components/AdminCrud";
import { api } from "@/lib/api";

export default function AdminAreasPage() {
  return (
    <AdminCrud
      title="Manage Collection Areas"
      subtitle="Customers can only request pickups from active service areas."
      entityLabel="Area"
      fetchList={(params) => api.getAdminAreas(params)}
      createItem={(body) => api.createArea(body)}
      updateItem={(id, body) => api.updateArea(id, body)}
      deleteItem={(id) => api.deleteArea(id)}
      fields={[
        { key: "name", label: "Area name", required: true, placeholder: "e.g. Mirpur" },
        { key: "city", label: "City / district", required: true, placeholder: "e.g. Dhaka" },
        { key: "description", label: "Short description", type: "textarea", placeholder: "Coverage notes for this area" },
        { key: "isActive", label: "Active (accepting requests)", type: "toggle" },
      ]}
      columns={[
        { label: "Area", render: (row) => <span className="font-bold">{row.name}</span> },
        { label: "City / district", render: (row) => row.city || "—" },
        {
          label: "Description",
          render: (row) => (
            <span className="line-clamp-2 block max-w-72 text-muted-foreground">{row.description || "—"}</span>
          ),
        },
      ]}
    />
  );
}

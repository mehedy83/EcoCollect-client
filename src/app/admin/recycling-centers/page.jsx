"use client";

import AdminCrud from "@/components/AdminCrud";
import { api } from "@/lib/api";

export default function AdminCentersPage() {
  return (
    <AdminCrud
      title="Manage Recycling Centers"
      subtitle="Partner centers operators can select when recording recycling."
      entityLabel="Recycling Center"
      fetchList={(params) => api.getAdminCenters(params)}
      createItem={(body) => api.createCenter(body)}
      updateItem={(id, body) => api.updateCenter(id, body)}
      deleteItem={(id) => api.deleteCenter(id)}
      fields={[
        { key: "name", label: "Center name", required: true, placeholder: "e.g. GreenLoop Recycling Plant" },
        { key: "city", label: "City", placeholder: "e.g. Dhaka" },
        { key: "address", label: "Address", placeholder: "Full address" },
        { key: "phone", label: "Phone", placeholder: "+880 1XXX-XXXXXX" },
        { key: "description", label: "Description", type: "textarea", placeholder: "Materials handled, capacity…" },
        { key: "isActive", label: "Active", type: "toggle" },
      ]}
      columns={[
        { label: "Center", render: (row) => <span className="font-bold">{row.name}</span> },
        { label: "City", render: (row) => row.city || row.location || "—" },
        { label: "Address", render: (row) => <span className="line-clamp-2 block max-w-64 text-muted-foreground">{row.address || "—"}</span> },
        { label: "Phone", render: (row) => row.phone || "—" },
      ]}
    />
  );
}

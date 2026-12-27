"use client";

import AdminCrud from "@/components/AdminCrud";
import { acceptedExamples, categoryImage } from "@/components/CategoryCard";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/utils";

export default function AdminCategoriesPage() {
  return (
    <AdminCrud
      title="Manage Waste Categories"
      subtitle="Categories shown to customers. Inactive categories never appear in new requests."
      entityLabel="Category"
      fetchList={(params) => api.getAdminCategories(params)}
      createItem={(body) => api.createCategory(body)}
      updateItem={(id, body) => api.updateCategory(id, body)}
      deleteItem={(id) => api.deleteCategory(id)}
      fields={[
        { key: "name", label: "Category name", required: true, placeholder: "e.g. Plastic Waste" },
        { key: "description", label: "Description", type: "textarea", required: true, placeholder: "Short description of this waste type" },
        { key: "image", label: "Category image", type: "image", required: true },
        { key: "pricePerKg", label: "Price per kg (৳)", type: "number", step: "0.01", required: true, placeholder: "e.g. 30" },
        {
          key: "acceptedExamples", label: "Accepted examples", type: "csv",
          placeholder: "Bottles, containers, packaging",
          hint: "Separate examples with commas.",
        },
        { key: "isActive", label: "Active (visible to customers)", type: "toggle" },
      ]}
      columns={[
        {
          label: "Category",
          render: (row) => (
            <span className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={categoryImage(row)} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
              <span>
                <span className="block font-bold">{row.name}</span>
                <span className="line-clamp-1 block max-w-56 text-xs text-muted-foreground">{row.description}</span>
              </span>
            </span>
          ),
        },
        { label: "Price / kg", render: (row) => <span className="font-bold">{formatMoney(row.pricePerKg)}</span> },
        {
          label: "Accepted examples",
          render: (row) => (
            <span className="line-clamp-2 block max-w-52 text-muted-foreground">
              {acceptedExamples(row).join(", ") || "—"}
            </span>
          ),
        },
      ]}
    />
  );
}

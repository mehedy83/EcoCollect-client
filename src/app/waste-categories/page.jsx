"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Recycle, Search } from "lucide-react";
import CategoryCard, { acceptedExamples, categoryImage } from "@/components/CategoryCard";
import { EmptyState } from "@/components/Bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatMoney, pickList } from "@/lib/utils";

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(pickList(res)))
      .catch(() => setCategories([]));
  }, []);

  const filtered = (categories || []).filter((c) =>
    `${c.name} ${c.description || ""}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const examples = selected ? acceptedExamples(selected) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-extrabold uppercase tracking-widest text-primary">Waste Categories</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Accepted waste &amp; pricing</h1>
        <p className="mt-3 text-muted-foreground">
          Only active categories are shown. Prices are per kilogram and are locked into
          your request when you submit it.
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-xl">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-12 rounded-full pl-12"
          aria-label="Search waste categories"
        />
      </div>

      <div className="mt-10">
        {categories === null ? (
          <CardSkeletonGrid count={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={categories.length ? "No matching categories" : "Categories coming soon"}
            message={
              categories.length
                ? "Try a different search term."
                : "Our team is setting up collection categories. Please check back shortly."
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c, i) => (
              <CategoryCard key={c._id} category={c} index={i} onLearnMore={setSelected} />
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name || "Category details"}
        description={selected ? `${formatMoney(selected.pricePerKg)} per kg` : ""}
        className="max-w-2xl"
      >
        {selected ? (
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={categoryImage(selected)} alt={selected.name} className="h-60 w-full rounded-2xl object-cover" />
            <p className="mt-5 leading-relaxed text-muted-foreground">
              {selected.description || "Safe, scheduled collection for this waste type."}
            </p>
            {examples.length ? (
              <div className="mt-5">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <Recycle className="h-5 w-5 text-primary" /> Accepted examples
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {examples.map((ex) => (
                    <Badge key={ex} variant="default" className="px-3 py-1 text-sm">
                      <CheckCircle2 className="h-3.5 w-3.5" /> {ex}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/dashboard/request-pickup" className={buttonVariants({ size: "lg" })}>
                Request Pickup <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={() => setSelected(null)} className={buttonVariants({ variant: "outline", size: "lg" })}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}

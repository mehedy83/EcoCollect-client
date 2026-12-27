"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarClock, Home, Recycle } from "lucide-react";
import CategoryCard from "@/components/CategoryCard";
import { EmptyState } from "@/components/Bits";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { pickList } from "@/lib/utils";

const OFFERINGS = [
  [Home, "Household collection", "Scheduled doorstep pickup for homes and apartments, with per-category weighing and online payment."],
  [Building2, "Business collection", "Regular collection for offices, shops and restaurants that generate larger volumes of sorted waste."],
  [CalendarClock, "Flexible scheduling", "Choose your preferred date and time slot; the assigned operator confirms the final schedule."],
  [Recycle, "Sorting & recycling", "Collected waste is split into recyclable and non-recyclable portions at partner recycling centers."],
];

export default function ServicesPage() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(pickList(res)))
      .catch(() => setCategories([]));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-extrabold uppercase tracking-widest text-primary">Our Services</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Waste collection services</h1>
        <p className="mt-3 text-muted-foreground">
          Every service below is powered by the live waste categories our admin team
          manages — pricing and availability are always up to date.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {OFFERINGS.map(([Icon, title, text]) => (
          <Card key={title} className="h-full">
            <CardContent className="pt-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-xl font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="mt-16 text-center font-display text-3xl font-extrabold">Collection by category</h2>
      <div className="mt-8">
        {categories === null ? (
          <CardSkeletonGrid count={6} />
        ) : categories.length === 0 ? (
          <EmptyState
            title="Services coming soon"
            message="Collection categories are being set up. Please check back shortly."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => (
              <CategoryCard key={c._id} category={c} index={i} />
            ))}
          </div>
        )}
      </div>

      <div className="hero-gradient mt-16 rounded-3xl px-6 py-12 text-center text-white">
        <h2 className="font-display text-3xl font-extrabold">Need a pickup this week?</h2>
        <p className="mx-auto mt-2 max-w-xl text-emerald-50">
          Create a request in five guided steps and track it all the way to recycling.
        </p>
        <Link href="/dashboard/request-pickup" className={`${buttonVariants({ variant: "gold", size: "lg" })} mt-7`}>
          Request Pickup <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}

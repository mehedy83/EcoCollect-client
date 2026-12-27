"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Recycle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IMAGES } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";

export const categoryImage = (category, index = 0) =>
  category?.image || IMAGES.categoryFallback[index % IMAGES.categoryFallback.length];

export const acceptedExamples = (category) => {
  const raw = category?.acceptedExamples ?? category?.examples ?? category?.acceptedItems;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string" && raw.trim()) return raw.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
};

export default function CategoryCard({ category, index = 0, onLearnMore, showPrice = true }) {
  const examples = acceptedExamples(category);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: (index % 3) * 0.07, duration: 0.35 }}
      className="h-full"
    >
      <Card className="flex h-full flex-col overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={categoryImage(category, index)}
          alt={category?.name || "Waste category"}
          className="h-48 w-full shrink-0 object-cover"
          loading="lazy"
        />
        <CardContent className="flex flex-1 flex-col pt-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-bold">{category?.name}</h3>
            {showPrice && category?.pricePerKg !== undefined ? (
              <Badge variant="default" className="shrink-0">{formatMoney(category.pricePerKg)} / kg</Badge>
            ) : null}
          </div>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
            {category?.description || "Safe, scheduled collection for this waste type."}
          </p>
          {examples.length ? (
            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
              <Recycle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="line-clamp-2">Accepted: {examples.join(", ")}</span>
            </p>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-2">
            {onLearnMore ? (
              <button type="button" onClick={() => onLearnMore(category)} className={buttonVariants({ variant: "outline", size: "sm" })}>
                Learn More
              </button>
            ) : (
              <Link href="/waste-categories" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Learn More
              </Link>
            )}
            <Link href="/dashboard/request-pickup" className={buttonVariants({ size: "sm" })}>
              Request Pickup <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

"use client";

import Link from "next/link";
import { Leaf } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function ErrorState({ code, title, message, primaryHref = "/", primaryLabel = "Go to Home", secondary }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
        <Leaf className="h-10 w-10" />
      </span>
      <p className="mt-6 font-display text-6xl font-extrabold text-gradient">{code}</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">{title}</h1>
      <p className="mt-3 text-muted-foreground">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={primaryHref} className={buttonVariants({ size: "lg" })}>{primaryLabel}</Link>
        {secondary}
      </div>
    </div>
  );
}

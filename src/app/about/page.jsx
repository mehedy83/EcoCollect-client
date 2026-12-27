import Link from "next/link";
import { Leaf, Recycle, ShieldCheck, Truck, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IMAGES } from "@/lib/constants";

export const metadata = { title: "About Us — EcoCollect" };

const VALUES = [
  [Leaf, "Environment first", "Every collection is designed to divert waste from landfill and recover materials for reuse."],
  [ShieldCheck, "Transparent by default", "Published per-kg pricing, actual-weight billing and a recycling summary for every request."],
  [Users, "Community powered", "Households, businesses, operators and recycling centers connected on one platform."],
  [Truck, "Reliable operations", "Scheduled pickups, trained operators and status updates from request to completion."],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-widest text-primary">About Us</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
            Making recycling the easy choice
          </h1>
          <div className="mt-5 space-y-4 leading-relaxed text-muted-foreground">
            <p>
              EcoCollect is a smart waste collection and recycling platform built for
              households and businesses that want a cleaner neighbourhood without the
              hassle. Instead of waiting for irregular collections or dumping mixed
              waste, you schedule a pickup for exactly the categories you have.
            </p>
            <p>
              Our workflow connects three roles on one platform: customers request
              collections, admins review and assign them, and operators collect, weigh
              and sort the waste. After secure online payment, the sorted material goes
              to partner recycling centers and the customer receives a full recycling
              summary — recyclable and non-recyclable weights included.
            </p>
            <p>
              The result is less improper disposal, more recovered material, and a
              collection service people can actually trust.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>Join EcoCollect</Link>
            <Link href="/services" className={buttonVariants({ variant: "outline", size: "lg" })}>Explore Services</Link>
          </div>
        </div>
        <div className="grid gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGES.about} alt="Recycling facility sorting materials" className="h-72 w-full rounded-3xl object-cover" />
          <div className="grid grid-cols-2 gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMAGES.sorting} alt="Sorted recyclable materials" className="h-44 w-full rounded-3xl object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMAGES.garden} alt="Green plants growing" className="h-44 w-full rounded-3xl object-cover" />
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(([Icon, title, text]) => (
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

      <div className="hero-gradient mt-16 rounded-3xl px-6 py-12 text-center text-white">
        <Recycle className="mx-auto h-10 w-10" />
        <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold">
          Our mission: zero recyclable waste in landfill
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-emerald-50">
          One scheduled pickup at a time, we help cities recover plastic, paper, glass,
          metal and organic waste — and prove it with data.
        </p>
      </div>
    </div>
  );
}

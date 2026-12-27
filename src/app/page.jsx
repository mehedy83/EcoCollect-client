"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight, BadgeCheck, CalendarClock, ClipboardList, CreditCard, Leaf,
  MapPin, Recycle, ShieldCheck, Sparkles, Star, Truck, Wallet,
} from "lucide-react";
import CategoryCard from "@/components/CategoryCard";
import { EmptyState } from "@/components/Bits";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { IMAGES } from "@/lib/constants";
import { dashboardPathForRole, pickList } from "@/lib/utils";

function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-sm font-extrabold uppercase tracking-widest text-primary">{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">{title}</h2>
      {subtitle ? <p className="mt-3 text-muted-foreground">{subtitle}</p> : null}
    </div>
  );
}

const WHY = [
  [CalendarClock, "Scheduled pickups", "Choose a date and time slot that suits you — our operators arrive on schedule and confirm collection on the spot."],
  [Wallet, "Transparent pricing", "Clear price-per-kg for every category. You see the estimated fee before you submit and the final fee after weighing."],
  [Recycle, "Verified recycling", "Collected waste is sorted into recyclable and non-recyclable portions, and you can see the full recycling summary."],
  [ShieldCheck, "Safe & accountable", "Approved operators, collection proof photos, status timelines and in-app notifications at every step."],
];

const STEPS = [
  [ClipboardList, "Submit a request", "Pick waste categories, estimate the weight and tell us where and when to collect."],
  [BadgeCheck, "Admin approves", "Our team reviews your request and assigns a trained collection operator."],
  [Truck, "Operator collects", "The operator collects your waste and records the actual weight of each category."],
  [CreditCard, "Pay online", "Pay the final fee securely through the payment gateway — no cash needed."],
  [Recycle, "Sorted & recycled", "Waste is sorted at a recycling center and your recycling summary is published."],
];

const TESTIMONIALS = [
  ["Farhana Rahman", "Mirpur, Dhaka", "Booking a pickup takes two minutes. The operator weighed everything in front of me and the final bill matched the estimate closely."],
  ["Tanvir Ahmed", "Uttara, Dhaka", "I finally know where my plastic and e-waste go. The recycling summary after each collection is a brilliant touch."],
  ["Sharmin Akter", "Dhanmondi, Dhaka", "No more waiting for the local van. Scheduled slots, polite operators and online payment — EcoCollect just works."],
];

const FAQS = [
  ["Which waste types does EcoCollect accept?", "All active categories shown on our Waste Categories page — typically plastic, paper, glass, metal, organic and e-waste. Each category lists examples of accepted items and its price per kilogram."],
  ["How is the collection fee calculated?", "The estimated fee uses your estimated weight. After collection, the operator records the actual weight and the final fee is calculated on our server as actual weight × the saved price per kg for each category."],
  ["When do I pay?", "After your waste is collected and weighed, the request moves to Awaiting Payment. You then pay securely online; only a gateway-verified payment marks the request as paid."],
  ["Can I cancel a request?", "Yes — you can cancel while the request is Requested, Approved or Scheduled. Once collection has started, please contact support instead."],
];

export default function HomePage() {
  const { data: session } = useSession();
  const user = session?.user;
  const [categories, setCategories] = useState(null);
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(pickList(res)))
      .catch(() => setCategories([]));
    api.getAreas()
      .then((res) => setAreas(pickList(res)))
      .catch(() => setAreas([]));
  }, []);

  const pickupHref = user
    ? user.role === "customer"
      ? "/dashboard/request-pickup"
      : dashboardPathForRole(user.role)
    : "/register";

  return (
    <>
      {/* Hero */}
      <section className="hero-gradient text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold">
              <Sparkles className="h-4 w-4" /> Smart Waste Collection &amp; Recycling
            </p>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Waste pickup that gives back to the planet
            </h1>
            <p className="mt-5 max-w-xl text-lg text-emerald-50">
              Request a scheduled collection for plastic, paper, glass, metal and more.
              Track every step, pay online, and see exactly how much of your waste was recycled.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={pickupHref} className={buttonVariants({ variant: "gold", size: "lg" })}>
                Request Waste Pickup <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/60 px-8 text-base font-semibold text-white transition-colors hover:bg-white/10"
              >
                Explore Services
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-8 text-sm">
              {[["5-step", "guided request"], ["100%", "transparent pricing"], ["Verified", "recycling summary"]].map(([big, small]) => (
                <span key={small}>
                  <span className="block font-display text-2xl font-extrabold">{big}</span>
                  <span className="text-emerald-100">{small}</span>
                </span>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={IMAGES.hero}
              alt="Sorted recyclable waste ready for collection"
              className="h-80 w-full rounded-3xl object-cover shadow-2xl sm:h-[28rem]"
            />
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-card px-5 py-4 text-card-foreground shadow-xl">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                <Recycle className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-display text-lg font-extrabold leading-tight">Sorted &amp; recycled</span>
                <span className="block text-xs text-muted-foreground">Every collection, fully tracked</span>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Dynamic categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Waste Categories"
          title="What we collect"
          subtitle="Active categories managed by our team, with clear per-kilogram pricing."
        />
        {categories === null ? (
          <CardSkeletonGrid count={6} />
        ) : categories.length === 0 ? (
          <EmptyState
            title="Categories coming soon"
            message="Our team is setting up collection categories. Please check back shortly, or ask the Eco Assistant below."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((c, i) => (
              <CategoryCard key={c._id} category={c} index={i} />
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Link href="/waste-categories" className={buttonVariants({ variant: "outline", size: "lg" })}>
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-muted/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Why Choose Us" title="Collection you can trust" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(([Icon, title, text], i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.35 }}
                className="h-full"
              >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="How It Works"
          title="From doorstep to recycling center"
          subtitle="Five simple steps, with notifications and a live status timeline throughout."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(([Icon, title, text], i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.35 }}
              className="relative h-full"
            >
              <Card className="h-full text-center">
                <CardContent className="pt-6">
                  <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Icon className="h-7 w-7" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-lime-500 text-xs font-extrabold text-emerald-950">
                      {i + 1}
                    </span>
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recycling awareness */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="grid items-stretch overflow-hidden rounded-3xl border border-border bg-card lg:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGES.awareness} alt="Hands holding a young green plant" className="h-72 w-full object-cover lg:h-full" />
          <div className="p-8 lg:p-12">
            <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-primary">
              <Leaf className="h-4 w-4" /> Recycling Awareness
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold">Small sorting habits, big impact</h2>
            <div className="mt-4 space-y-3 text-muted-foreground">
              <p>
                Recycling one tonne of plastic saves roughly 5,774 kWh of energy, and
                recycling aluminium uses up to 95% less energy than producing it from raw
                materials. When waste is mixed and dumped, none of that value can be recovered.
              </p>
              <p>
                EcoCollect keeps materials separate from the moment of collection, records
                recyclable and non-recyclable weights for every request, and routes sorted
                waste to partner recycling centers — so your household waste becomes a
                resource, not landfill.
              </p>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm font-semibold">
              {["Rinse containers before pickup", "Keep e-waste and batteries separate", "Flatten cardboard to save space", "Never mix medical or hazardous waste"].map((tip) => (
                <li key={tip} className="flex items-center gap-2.5">
                  <BadgeCheck className="h-5 w-5 shrink-0 text-primary" /> {tip}
                </li>
              ))}
            </ul>
            <Link href="/waste-categories" className={`${buttonVariants({ size: "lg" })} mt-8`}>
              See accepted waste <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Extra section 1: service areas */}
      <section className="bg-muted/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Service Areas"
            title="Where we collect"
            subtitle="Active collection areas managed by the EcoCollect team."
          />
          {areas.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {areas.slice(0, 8).map((a) => (
                <Card key={a._id} className="h-full">
                  <CardContent className="pt-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold">{a.name}</h3>
                    <p className="text-sm font-semibold text-primary">{a.city}</p>
                    {a.description ? <p className="mt-1.5 text-sm text-muted-foreground">{a.description}</p> : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Expanding soon"
              message="Service areas will appear here as our team activates them. Register to be ready for launch in your neighbourhood."
              action={<Link href="/register" className={buttonVariants()}>Register now</Link>}
            />
          )}
        </div>
      </section>

      {/* Extra section 2: testimonials + FAQ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading eyebrow="Community" title="Loved by households" />
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map(([name, place, text]) => (
            <Card key={name} className="h-full">
              <CardContent className="flex h-full flex-col pt-6">
                <span className="flex gap-1 text-amber-500" aria-label="5 star rating">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </span>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">“{text}”</p>
                <p className="mt-4 font-bold">{name}</p>
                <p className="text-xs text-muted-foreground">{place}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mx-auto mt-16 max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <div className="space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-border bg-card px-5 py-4">
                <summary className="cursor-pointer list-none font-bold marker:hidden">{q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="hero-gradient rounded-3xl px-6 py-14 text-center text-white">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold sm:text-4xl">
            Ready to clear out your recyclables?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-emerald-50">
            Create a free customer account and schedule your first EcoCollect pickup today.
          </p>
          <Link href={pickupHref} className={`${buttonVariants({ variant: "gold", size: "lg" })} mt-8`}>
            Request Waste Pickup <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
}

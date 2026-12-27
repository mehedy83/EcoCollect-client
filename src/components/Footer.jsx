"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import Logo from "./Logo";
import { api } from "@/lib/api";
import { CONTACT } from "@/lib/constants";
import { pickList } from "@/lib/utils";

// Latest X logo (not the old Twitter bird).
function XIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(pickList(res).slice(0, 6)))
      .catch(() => setCategories([]));
  }, []);

  const socials = [
    ["Facebook", Facebook],
    ["Instagram", Instagram],
    ["LinkedIn", Linkedin],
  ];

  return (
    <footer className="mt-16 bg-emerald-950 text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo textClassName="text-white" />
          <p className="mt-4 text-sm leading-relaxed text-emerald-200">
            EcoCollect makes waste collection simple: request a pickup, track your
            collection, pay online, and see exactly how much of your waste was recycled.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(([label, Icon]) => (
              <a
                key={label} href="#" aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-900 text-emerald-100 transition-colors hover:bg-emerald-600"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <a
              href="#" aria-label="X"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-900 text-emerald-100 transition-colors hover:bg-emerald-600"
            >
              <XIcon />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[["Home", "/"], ["About Us", "/about"], ["Services", "/services"], ["Waste Categories", "/waste-categories"], ["Login", "/login"], ["Register", "/register"]].map(([label, href]) => (
              <li key={href}><Link href={href} className="text-emerald-200 hover:text-white hover:underline">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-white">Waste Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.length ? (
              categories.map((c) => (
                <li key={c._id}>
                  <Link href="/waste-categories" className="text-emerald-200 hover:text-white hover:underline">{c.name}</Link>
                </li>
              ))
            ) : (
              <li><Link href="/waste-categories" className="text-emerald-200 hover:text-white hover:underline">Browse all categories</Link></li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-white">Contact Us</h3>
          <ul className="mt-4 space-y-3 text-sm text-emerald-200">
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {CONTACT.address}</li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex items-start gap-2.5 hover:text-white">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" /> {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="flex items-start gap-2.5 hover:text-white">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" /> {CONTACT.phone}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-emerald-300 sm:px-6">
          <p>© {new Date().getFullYear()} EcoCollect. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-white hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white hover:underline">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

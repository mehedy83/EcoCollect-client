"use client";

import Guard from "@/components/Guard";
import ProfileForm from "@/components/ProfileForm";

// Profile for operator / admin (customers use /dashboard/profile).
export default function ProfilePage() {
  return (
    <Guard>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <ProfileForm />
      </div>
    </Guard>
  );
}

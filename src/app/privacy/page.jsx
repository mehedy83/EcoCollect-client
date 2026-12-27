import { CONTACT } from "@/lib/constants";

export const metadata = { title: "Privacy Policy — EcoCollect" };

const SECTIONS = [
  ["Information we collect", "When you register we store your name, email address and phone number. When you request a collection we store the pickup address, selected waste categories, estimated and actual weights, uploaded images, payment transaction references and recycling records linked to your account."],
  ["How we use it", "Your information is used to schedule and complete collections, assign operators, calculate fees, process payments, send in-app notifications and show your collection and recycling history. Operators only see requests assigned to them."],
  ["Payments", "Payments are processed by our payment gateway partner. EcoCollect stores transaction IDs, amounts and statuses for your records, but never stores your card or mobile-banking credentials."],
  ["Images", "Waste, proof and profile images you upload are stored with our image hosting provider (Cloudinary) and are visible to you, the assigned operator and EcoCollect admins for operational purposes."],
  ["AI assistant", "Messages you send to the Eco Assistant are processed by our AI provider to generate recycling guidance. Do not share passwords or payment details in the chat."],
  ["Your choices", "You can update your profile information from your dashboard at any time. To request account or data deletion, contact us using the details below."],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-8 space-y-8">
        {SECTIONS.map(([title, text]) => (
          <section key={title}>
            <h2 className="font-display text-2xl font-bold">{title}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
        <section>
          <h2 className="font-display text-2xl font-bold">Contact</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Questions about this policy? Email{" "}
            <a href={`mailto:${CONTACT.email}`} className="font-bold text-primary hover:underline">{CONTACT.email}</a>{" "}
            or call {CONTACT.phone}.
          </p>
        </section>
      </div>
    </div>
  );
}

import { CONTACT } from "@/lib/constants";

export const metadata = { title: "Terms & Conditions — EcoCollect" };

const SECTIONS = [
  ["Accounts", "Public registration creates a Customer account only. Operator accounts are created by EcoCollect admins. You are responsible for keeping your login credentials secure and for the accuracy of your contact and pickup information."],
  ["Collection requests", "You may request collection only from active service areas and for active waste categories. Estimated weights are used for planning and estimated pricing; the final fee is based on the actual weight recorded by the operator and the price per kg saved with your request."],
  ["Cancellations", "Customers may cancel a request while it is Requested, Approved or Scheduled. Once collection has started, cancellation must be arranged with EcoCollect support. EcoCollect may reject requests that contain hazardous or unaccepted waste."],
  ["Payments", "The final collection fee becomes payable after collection and weighing. Payments are completed through our payment gateway and only gateway-verified payments mark a request as paid. Failed or cancelled payments may be retried from the request details page."],
  ["Accepted waste", "Only the waste types listed under each category are accepted. Medical, chemical and other hazardous waste must not be included unless a category explicitly allows it. Operators may refuse unaccepted items at pickup."],
  ["Recycling records", "After payment, operators record recyclable and non-recyclable weights for each category. These records are shown in your dashboard as the recycling summary for the request."],
  ["Liability", "EcoCollect works to arrive within the confirmed schedule but may reschedule due to weather, traffic or safety concerns, with notification through the platform."],
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold">Terms &amp; Conditions</h1>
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
            Questions about these terms? Email{" "}
            <a href={`mailto:${CONTACT.email}`} className="font-bold text-primary hover:underline">{CONTACT.email}</a>{" "}
            or call {CONTACT.phone}.
          </p>
        </section>
      </div>
    </div>
  );
}

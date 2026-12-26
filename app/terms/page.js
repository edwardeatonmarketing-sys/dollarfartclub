import Link from "next/link";
import Logo from "../Logo";

export const metadata = { title: "Terms & refunds" };

// EDIT THIS PAGE: put your own name or business name and contact email in.
// Stripe asks for terms, a refund policy and a contact address on your site.
export default function Terms() {
  const email = process.env.CONTACT_EMAIL || "dollarfartclub@gmail.com";
  return (
    <main className="page">
      <Logo />
      <h1>Terms &amp; refunds</h1>
      <p>The Dollar Fart Club sells digital novelty sound messages ("boxes"). When you pay, you get a link to send to someone you know. When they open it, it plays the sound you chose.</p>
      <h3>Fair use</h3>
      <p>Send boxes to people you know, as a joke. Don't use the club to harass, threaten or bully anyone. Anyone who opens a box can report it, which stops it opening. We may remove boxes and refuse service at our discretion.</p>
      <h3>Refunds</h3>
      <p>Boxes are digital and delivered instantly, so they're non-refundable once paid. If something went wrong and your link doesn't work, email us within 14 days and we'll fix it or refund you.</p>
      <h3>Privacy</h3>
      <p>We store which sound you picked, whether you signed it, and when it was opened. Payments are handled by Stripe; we never see your card details. We don't sell your data.</p>
      <h3>Contact</h3>
      <p>{email}</p>
      <p><Link href="/">Back to the farts</Link></p>
    </main>
  );
}

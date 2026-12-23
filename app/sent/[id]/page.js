import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getPaidBox } from "../../lib/server";
import { findFart, findTune } from "../../lib/catalog";
import { Mark } from "../../Logo";
import Share from "./Share";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your box is packed", robots: { index: false } };

export default async function Sent({ params }) {
  const { id } = await params;
  const box = await getPaidBox(id);
  if (!box) notFound();

  if (box.unpaid) {
    return (
      <main className="solo">
        <Mark size={44} />
        <h1>Payment not finished</h1>
        <p className="sub">Your box isn't paid for yet, so it won't open. <Link href="/">Try again</Link>.</p>
      </main>
    );
  }

  const h = await headers();
  const site = process.env.SITE_URL || `https://${h.get("host")}`;
  const sym = box.kind === "symphony";
  const thing = sym ? findTune(box.item) : findFart(box.item);
  const url = `${site}/b/${id}`;
  const text = sym
    ? `${box.anon ? "Someone" : "I"} sent you a very fancy box 🎻📦 Turn your sound ALL the way up.`
    : `${box.anon ? "Someone" : "I"} sent you a box 📦 Open it with your sound on.`;

  return (
    <main className="solo" style={{ maxWidth: 560, margin: "0 auto" }}>
      <Link href="/" aria-label="The Dollar Fart Club"><Mark size={44} /></Link>
      <h1>Box packed.</h1>
      <p className="sub">{thing.name}, {box.anon ? "anonymous" : "signed"}. Now send it to your victim.</p>
      <Share text={text} url={url} opened={box.openedAt || 0} opens={box.opens || 0} demo={!!box.demo} />
      <Link className="ghost" href="/">Send another</Link>
    </main>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getPaidBox } from "../../lib/server";
import { PRODUCTS, money } from "../../lib/catalog";
import { Mark } from "../../Logo";
import Box from "../../Box";
import Report from "./Report";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const box = await getPaidBox(id).catch(() => null);
  const sym = box?.kind === "symphony";
  return {
    title: sym ? "Someone sent you a very fancy box 🎻" : "Someone sent you a box 📦",
    description: sym ? "Turn your sound all the way up." : "Open it with your sound on.",
    robots: { index: false },
  };
}

export default async function BoxPage({ params }) {
  const { id } = await params;
  const box = await getPaidBox(id);
  if (!box || box.unpaid) notFound();

  if (box.reported) {
    return (
      <main className="solo">
        <Mark size={44} />
        <h1>This box has been removed</h1>
        <p className="sub">Someone reported it, so it won't open any more.</p>
      </main>
    );
  }

  const sym = box.kind === "symphony";
  return (
    <main className="solo">
      <Link href="/" aria-label="The Dollar Fart Club"><Mark size={44} /></Link>
      <h1>{sym ? "You've been sent a very fancy box." : "You've been sent a box."}</h1>
      <p className="sub">
        {box.anon ? "We can't tell you who. That's the point." : `It's from a mate who paid ${money(PRODUCTS[box.kind].price)} for this.`}{" "}
        <b>Sound {sym ? "ALL the way " : ""}up, then tap it.</b>
      </p>
      <Box kind={box.kind} item={box.item} id={id} />
      <div className="row">
        <Link className="btn acc" href="/">Get revenge · {money(PRODUCTS.fart.price)}</Link>
      </div>
      <Report id={id} />
      <p className="note" style={{ marginTop: "auto" }}>The Dollar Fart Club</p>
    </main>
  );
}

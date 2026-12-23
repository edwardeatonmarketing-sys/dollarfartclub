import { DEMO, demoId, stripe, newId, saveBox, valid } from "../../lib/server";
import { PRODUCTS, CURRENCY } from "../../lib/catalog";

export async function POST(req) {
  const { kind, item, anon } = await req.json().catch(() => ({}));
  const thing = valid(kind, item);
  if (!thing) return Response.json({ error: "Pick a fart first." }, { status: 400 });

  // Demo mode: skip payment, go straight to the "box packed" page.
  if (DEMO) return Response.json({ url: `/sent/${demoId(kind, item, anon)}` });

  const product = PRODUCTS[kind];
  const id = newId();
  const site = process.env.SITE_URL || new URL(req.url).origin;
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{
      quantity: 1,
      price_data: {
        currency: CURRENCY,
        unit_amount: product.price,
        product_data: { name: product.name, description: `${thing.name}. Delivered in a box. Non-refundable, obviously.` },
      },
    }],
    metadata: { box: id, kind, item, anon: anon ? "1" : "0" },
    success_url: `${site}/sent/${id}`,
    cancel_url: `${site}/?cancelled=1`,
  });

  // Unpaid boxes vanish after a day.
  await saveBox(id, { kind, item, anon: !!anon, paid: false, session: session.id, created: Date.now() }, 60 * 60 * 24);
  return Response.json({ url: session.url });
}

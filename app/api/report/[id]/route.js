import { DEMO, redis, getPaidBox, saveBox } from "../../../lib/server";

// Anyone who opens a box can report it. Reported boxes stop opening, and land in the
// "reports" list in your database so you can look at them.
export async function POST(_req, { params }) {
  const { id } = await params;
  const box = await getPaidBox(id);
  if (!box || box.unpaid) return Response.json({ ok: false }, { status: 404 });
  if (DEMO) return Response.json({ ok: true, demo: true });
  box.reported = Date.now();
  await saveBox(id, box);
  await redis().lpush("reports", JSON.stringify({ id, at: box.reported, session: box.session }));
  return Response.json({ ok: true });
}

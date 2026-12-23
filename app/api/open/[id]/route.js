import { DEMO, getPaidBox, saveBox } from "../../../lib/server";

export async function POST(_req, { params }) {
  const { id } = await params;
  const box = await getPaidBox(id);
  if (!box || box.unpaid) return Response.json({ ok: false }, { status: 404 });
  if (DEMO) return Response.json({ ok: true, demo: true });
  box.openedAt ||= Date.now();
  box.opens = (box.opens || 0) + 1;
  await saveBox(id, box);
  return Response.json({ ok: true });
}

"use client";
import { useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import { FARTS, TUNES, PRODUCTS, money } from "./lib/catalog";
import { playFart, playSymphony } from "./lib/sound";

const Wave = ({ seed }) => (
  <span className="wave">{[5, 9, 12, 7, 11, 6, 9, 4].map((h, i) => <i key={i} style={{ height: ((h + seed * (i + 1)) % 12) + 3 }} />)}</span>
);

export default function Home({ demo }) {
  const [kind, setKind] = useState("fart");
  const [fart, setFart] = useState(FARTS[0].id);
  const [tune, setTune] = useState(TUNES[0].id);
  const [anon, setAnon] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sym = kind === "symphony";
  const price = money(PRODUCTS[kind].price);
  const list = sym ? TUNES : FARTS;
  const chosen = sym ? tune : fart;

  function choose(id) {
    if (sym) { setTune(id); playSymphony(id, { maxNotes: 7 }); }
    else { setFart(id); playFart(id); }
  }

  async function pay() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/checkout", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, item: chosen, anon }),
      });
      const j = await r.json();
      if (!j.url) throw new Error(j.error || "Checkout failed");
      location.href = j.url;
    } catch (e) { setErr(e.message || "Something went wrong. Try again."); setBusy(false); }
  }

  return (
    <>
      {demo && <div className="demo">Demo mode: no payment is taken. Links are real, so go ahead and send one.</div>}
      <div className="wrap">
        <nav className="top">
          <Logo />
          <div className="toplinks"><a href="#how">▶ Watch it</a><Link href="/terms">Terms</Link></div>
        </nav>

        <section className="hero">
          <div>
            <h1>Send someone a fart. In a box. For <em>{money(PRODUCTS.fart.price)}</em>.</h1>
            <p className="lede">They get a link. They open the box. It farts. Welcome to the club. They didn't ask to join either.</p>

            <div className="seg" role="group" aria-label="What to send">
              <button aria-pressed={!sym} onClick={() => setKind("fart")}>Single fart · {money(PRODUCTS.fart.price)}</button>
              <button className="gold" aria-pressed={sym} onClick={() => setKind("symphony")}>Fart Symphony · {money(PRODUCTS.symphony.price)}</button>
            </div>

            <div className="picks">
              {list.map((x, i) => (
                <button key={x.id} className="pk" aria-pressed={chosen === x.id} onClick={() => choose(x.id)}>
                  <b>{x.name}</b><small>{x.blurb}</small>
                  <span className="play">▶ Preview <Wave seed={i + 2} /></span>
                </button>
              ))}
            </div>

            <div className="sign">
              <button className="switch" role="switch" aria-checked={anon} aria-label="Send anonymously" onClick={() => setAnon(!anon)} />
              <span>{anon ? "Anonymous. They'll never know." : "Signed. Take the credit."}</span>
            </div>

            <button className={`pay ${sym ? "gold" : ""}`} onClick={pay} disabled={busy}>
              <span>{busy ? "Packing your box…" : `Send the ${sym ? "symphony" : "fart"}`}</span>
              <span>{price} →</span>
            </button>
            {err && <p className="err">{err}</p>}
            <p className="fine">{demo ? "Demo: you'll skip straight to your link." : "Secure checkout by Stripe. Apple Pay and Google Pay work."} You get a link to send straight after. <a href="#how">▶ Watch how it works</a></p>
          </div>

          <div className={`stage ${sym ? "gold" : ""}`} aria-hidden="true">
            <div className="blob" />
            <div className={`box shake ${sym ? "gold" : ""}`} style={{ pointerEvents: "none" }}>
              <div className="body"><div className="label">FRAGILE<br />contains: {sym ? "1× orchestra" : "1× fart"}</div></div>
              <div className="lid" />
            </div>
          </div>
        </section>

        <section className="how" id="how">
          <div className="howgrid">
          <figure className="vid">
            <video src="/how-it-works.mp4" poster="/how-it-works.jpg" controls playsInline preload="metadata" />
            <figcaption>30 seconds, start to fart. Sound on.</figcaption>
          </figure>
          <div>
          <h2>How it works</h2>
          <div className="steps">
            <div className="step"><b>1</b><h3>Pick a fart</h3><p>Five classics, or go big with a {money(PRODUCTS.symphony.price)} Fart Symphony played on real tunes.</p></div>
            <div className="step"><b>2</b><h3>Send the link</h3><p>Text it, WhatsApp it, DM it. They see a little box waiting for them.</p></div>
            <div className="step"><b>3</b><h3>They open it</h3><p>The lid flies off and it plays. They're now a member. Revenge costs {money(PRODUCTS.fart.price)}.</p></div>
          </div>
          </div>
          </div>
        </section>

        <footer><span>© The Dollar Fart Club. All sounds fake. All regret real.</span><Link href="/terms">Terms &amp; refunds</Link></footer>
      </div>
    </>
  );
}

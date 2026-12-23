"use client";
import { useState } from "react";
import { findFart, findTune } from "./lib/catalog";
import { playFart, playSymphony } from "./lib/sound";

const PUFFS = ["💨", "🎺", "🎻", "💨", "🥁", "💨"];
const memberNo = (id) => String([...(id || "x")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7)).padStart(5, "0");

// The box the recipient taps, then their "membership card".
export default function Box({ kind, item, id }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState("Tap the box");
  const [puffs, setPuffs] = useState([]);
  const [cloud, setCloud] = useState({ n: 0, w: "" });
  const sym = kind === "symphony";
  const thing = sym ? findTune(item) : findFart(item);

  async function go() {
    if (open) return;
    setOpen(true);
    if (id) fetch(`/api/open/${id}`, { method: "POST" }).catch(() => {});
    if (sym) {
      setMsg(`Now performing: ${thing.name}`);
      const len = await playSymphony(item, {
        onNote: (i) => setPuffs((p) => [...p.slice(-12), { k: i, x: 15 + Math.random() * 70, e: PUFFS[i % PUFFS.length] }]),
      });
      setTimeout(() => { setCloud((c) => ({ n: c.n + 1, w: "BRAVO!" })); setMsg("You've been serenaded."); setDone(true); }, (len - 1.5) * 1000);
    } else {
      setCloud((c) => ({ n: c.n + 1, w: thing.word }));
      const len = await playFart(item);
      setMsg(`You've been farted on. (${thing.name})`);
      setTimeout(() => setDone(true), len * 1000 + 400);
    }
  }

  function again() { setOpen(false); setPuffs([]); setMsg("Tap the box"); }

  return (
    <>
      <div className={`stage ${sym ? "gold" : ""}`}>
        <div className="blob" />
        <button className={`box ${sym ? "gold" : ""} ${open ? "open" : "shake"}`} onClick={go} aria-label="Open the box">
          <div className="body"><div className="label">FRAGILE<br />contains: ???</div></div>
          <div className="lid" />
        </button>
        {puffs.map((p) => <span key={p.k} className="puff" style={{ left: p.x + "%" }}>{p.e}</span>)}
        <div key={cloud.n} className={`cloud ${cloud.n ? "go" : ""}`}>{cloud.w}</div>
      </div>
      <p className="hint" aria-live="polite">{msg}</p>
      {done && (
        <div className={`member ${sym ? "gold" : ""}`}>
          <div><div className="k">The Dollar Fart Club</div><div className="v">Membership card</div></div>
          <div className="grid2">
            <div><div className="k">Member №</div><div className="v">{memberNo(id)}</div></div>
            <div><div className="k">Status</div><div className="v">{sym ? "Serenaded" : "Farted on"}</div></div>
            <div><div className="k">Inducted with</div><div className="v" style={{ fontSize: 15 }}>{thing.name}</div></div>
            <div><div className="k">Valid</div><div className="v" style={{ fontSize: 15 }}>Forever. Sorry.</div></div>
          </div>
        </div>
      )}
      {open && <button className="ghost" onClick={again}>Replay</button>}
    </>
  );
}

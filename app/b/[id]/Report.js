"use client";
import { useState } from "react";

export default function Report({ id }) {
  const [state, setState] = useState("idle");
  if (state === "done") return <p className="note">Thanks. That box has been removed.</p>;
  if (state === "ask")
    return (
      <div className="row">
        <span className="note">Report this box as abuse? It will stop opening.</span>
        <button className="ghost" onClick={async () => { await fetch(`/api/report/${id}`, { method: "POST" }); setState("done"); }}>Yes, report</button>
        <button className="ghost" onClick={() => setState("idle")}>Cancel</button>
      </div>
    );
  return <button className="ghost" onClick={() => setState("ask")}>Report this box</button>;
}

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Share({ text, url, opened, opens, demo }) {
  const router = useRouter();
  const [note, setNote] = useState("");

  useEffect(() => {
    if (opened || demo) return;
    const t = setInterval(() => router.refresh(), 15000); // check if they've opened it
    return () => clearInterval(t);
  }, [opened, demo, router]);

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ text, url }); } catch {}
      return;
    }
    copy();
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text} ${url}`); setNote("Copied. Paste it to your victim."); }
    catch { setNote("Couldn't copy. Press and hold the link instead."); }
  }

  return (
    <>
      <div className="bubble">{text}<br /><a href={url}>{url}</a></div>
      <div className="row">
        <button className="btn" onClick={share}>Send it</button>
        <button className="btn line" onClick={copy}>Copy message</button>
      </div>
      {note && <p className="note" aria-live="polite">{note}</p>}
      {demo ? (
        <p className="note">Demo mode: "opened" alerts switch on once the database is connected.</p>
      ) : (
        <p><span className={`status ${opened ? "on" : ""}`}>
          {opened ? `💨 Opened ${new Date(opened).toLocaleString()}${opens > 1 ? ` · played ${opens}×` : ""}` : "⏳ Not opened yet"}
        </span></p>
      )}
    </>
  );
}

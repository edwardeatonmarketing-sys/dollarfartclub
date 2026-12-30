import Link from "next/link";
import { Mark } from "./Logo";

export const metadata = { title: "No box here · The Dollar Fart Club" };

export default function NotFound() {
  return (
    <main className="solo" style={{ justifyContent: "center" }}>
      <Mark size={56} />
      <h1>No box here.</h1>
      <p className="sub">This box doesn't exist, has expired, or was never paid for. Either way, nobody's getting farted on today.</p>
      <div className="row" style={{ marginTop: 22 }}>
        <Link className="btn acc" href="/">Send someone a fart · £1</Link>
      </div>
    </main>
  );
}

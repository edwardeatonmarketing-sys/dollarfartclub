import Home from "./Home";
import { DEMO } from "./lib/server";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Home demo={DEMO} />;
}

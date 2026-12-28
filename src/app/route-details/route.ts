import { connection } from "next/server";
import { isAllowed, SIGNED_OUT } from "@/access/session";
import { createDetailsStore } from "@/details/store";
import { toDay } from "@/lib/day";

/** Downloads favourites, names and notes, to keep a copy somewhere else. */
export async function GET() {
  await connection();
  if (!(await isAllowed())) return new Response(SIGNED_OUT, { status: 401 });
  const file = await createDetailsStore().readFile();
  if (!file) return new Response("Nothing has been saved yet.", { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="route-details-${toDay(new Date())}.json"`,
      "Cache-Control": "no-store",
    },
  });
}

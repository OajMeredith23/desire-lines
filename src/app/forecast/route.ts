import { connection } from "next/server";
import { isAllowed, SIGNED_OUT } from "@/access/session";
import { loadForecast } from "@/weather/loadForecast";

/** The weather for the ideas screen, which shows its ideas without waiting for this. */
export async function GET() {
  await connection();
  if (!(await isAllowed())) return new Response(SIGNED_OUT, { status: 401 });
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json(await loadForecast(), { headers });
  } catch (error) {
    console.error("The forecast could not be loaded.", error);
    return new Response("The forecast could not be loaded.", { status: 502, headers });
  }
}

import { connection } from "next/server";
import { isAllowed, SIGNED_OUT } from "@/access/session";
import { loadGpx } from "@/features/explorer/loadGpx";
import { gpxDisposition } from "@/domain/gpx";

/** Downloads a route to follow on a bike computer. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/routes/[id]/gpx">,
) {
  await connection();
  if (!(await isAllowed())) return new Response(SIGNED_OUT, { status: 401 });
  const file = await loadGpx((await params).id);
  if (!file) {
    return new Response("The recording of this route could not be found.", {
      status: 404,
    });
  }
  return new Response(file.gpx, {
    headers: {
      "Content-Type": "application/gpx+xml",
      "Content-Disposition": gpxDisposition(file.name),
      "Cache-Control": "no-store",
    },
  });
}

import { getSiteNavigation } from "../../lib/site-cms";

export async function GET() {
  const navigation = await getSiteNavigation();
  return Response.json(navigation, { headers: { "Cache-Control": "no-store" } });
}

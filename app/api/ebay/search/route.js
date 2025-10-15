export const runtime = "nodejs"; // avoid Edge so Buffer works
export const dynamic = "force-dynamic"; // don't cache the route

import { getEbayAppToken } from "@/app/lib/ebayAuth";

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const limit = url.searchParams.get("limit") ?? "12";
    const offset = url.searchParams.get("offset") ?? "0";
    const filter = url.searchParams.get("filter") ?? "";
    const sort = url.searchParams.get("sort") ?? "";
    const fieldgroups = url.searchParams.get("fieldgroups") ?? "PRICE,REFINEMENTS,EXTENDED";

    const token = await getEbayAppToken();

    const baseUrl = process.env.EBAY_ENV === "PROD"
      ? "https://api.ebay.com/buy/browse/v1/item_summary/search"
      : "https://api.sandbox.ebay.com/buy/browse/v1/item_summary/search";

    const params = new URLSearchParams({ q, limit, offset });
    if (filter) params.set("filter", filter);
    if (sort) params.set("sort", sort);
    if (fieldgroups) params.set("fieldgroups", fieldgroups);

    const ebayResp = await fetch(`${baseUrl}?${params}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-EBAY-C-MARKETPLACE-ID": process.env.EBAY_MARKETPLACE_ID || "EBAY_US",
      },
      cache: "no-store",
    });

    const payload = await ebayResp.json();

    // Log helpful diagnostics to your server console
    console.log("[ebay/search]", ebayResp.status, payload?.errors ?? null);

    return new Response(JSON.stringify(payload), {
      status: ebayResp.status,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error("[ebay/search] fatal", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}

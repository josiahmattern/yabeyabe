let cached = null;

export async function getEbayAppToken() {
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.access_token;
  }

  const isProd = process.env.EBAY_ENV === "PROD";
  const tokenUrl = isProd
    ? "https://api.ebay.com/identity/v1/oauth2/token"
    : "https://api.sandbox.ebay.com/identity/v1/oauth2/token";

  const id = process.env.EBAY_CLIENT_ID;
  const secret = process.env.EBAY_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Missing EBAY_CLIENT_ID/EBAY_CLIENT_SECRET");

  const basic = Buffer.from(`${id}:${secret}`).toString("base64");

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: process.env.EBAY_SCOPE || "https://api.ebay.com/oauth/api_scope",
  });

  const r = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body,
    cache: "no-store",
  });

  const json = await r.json();
  if (!r.ok) {
    console.error("[ebayAuth] token fail", r.status, json);
    throw new Error(`Token request failed: ${r.status}`);
  }

  cached = {
    ...json,
    expiresAt: Date.now() + ((json.expires_in ?? 3600) * 1000),
  };
  return json.access_token;
}

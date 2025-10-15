import crypto from "crypto";

export const runtime = "nodejs";

// Keep this token the SAME as in the eBay Developer Portal
const VERIFICATION_TOKEN = process.env.EBAY_VERIFICATION_TOKEN;
// Full HTTPS endpoint URL (exactly what you entered on eBay)
const ENDPOINT = "https://yabeyabe.vercel.app/api/ebay/madn";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const challengeCode =
    searchParams.get("challenge_code") || searchParams.get("challengeCode");

  if (!challengeCode) {
    return new Response("Missing challenge_code", { status: 400 });
  }

  // Create SHA256 hash of (challengeCode + verificationToken + endpoint)
  const hash = crypto.createHash("sha256");
  hash.update(challengeCode);
  hash.update(VERIFICATION_TOKEN);
  hash.update(ENDPOINT);
  const responseHash = hash.digest("hex");

  const body = {
    challengeResponse: responseHash,
    verificationToken: VERIFICATION_TOKEN,
  };

  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json" },
    status: 200,
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    console.log("Received MADN event:", body);
    return new Response(null, { status: 204 });
  } catch {
    return new Response("Bad Request", { status: 400 });
  }
}

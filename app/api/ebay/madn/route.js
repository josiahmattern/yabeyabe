import crypto from "crypto";

export const runtime = "nodejs";

const VERIFICATION_TOKEN = process.env.EBAY_VERIFICATION_TOKEN; // put this in .env.local

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const challengeCode = searchParams.get("challenge_code");

    if (!challengeCode) {
      return new Response("Missing challenge_code", { status: 400 });
    }

    // eBay expects a SHA-256 hash of (challengeCode + verificationToken)
    const hash = crypto
      .createHash("sha256")
      .update(challengeCode + VERIFICATION_TOKEN)
      .digest("hex");

    const responseBody = {
      challengeResponse: hash,
      verificationToken: VERIFICATION_TOKEN,
    };

    return new Response(JSON.stringify(responseBody), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    console.error("MADN GET error:", err);
    return new Response("Error", { status: 500 });
  }
}

// POST handles actual deletion notifications (after verification)
export async function POST(req) {
  try {
    const body = await req.json();
    console.log("Received deletion notification:", body);

    // You’d delete user data here if applicable

    return new Response(null, { status: 204 });
  } catch (err) {
    console.error("MADN POST error:", err);
    return new Response("Bad Request", { status: 400 });
  }
}

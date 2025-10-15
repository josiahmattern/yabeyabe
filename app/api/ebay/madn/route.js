export const runtime = "nodejs"; // ensure Node, not Edge runtime

export async function POST(req) {
  try {
    // Parse the JSON body eBay sends
    const body = await req.json();

    // Example log for debugging — remove in production
    console.log("Received eBay MADN event:", body);

    // TODO:
    // If you ever store eBay user data, delete it here based on info in `body`
    // Example: body.metadata.notificationEvent -> "MARKETPLACE_ACCOUNT_DELETION"

    // Always respond quickly so eBay stops retrying
    return new Response(null, { status: 204 });
  } catch (err) {
    console.error("MADN route error:", err);
    // eBay will retry if you return 4xx or 5xx
    return new Response("Bad Request", { status: 400 });
  }
}

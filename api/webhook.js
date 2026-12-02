export default async function handler(req, res) {
  // 1. Meta Webhook Verification (GET)
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  }

  // 2. Incoming WhatsApp Messages (POST)
  if (req.method === "POST") {
    console.log("Incoming WhatsApp payload:", JSON.stringify(req.body));
    return res.sendStatus(200);
  }

  return res.sendStatus(405);
}

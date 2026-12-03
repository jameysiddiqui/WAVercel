export default async function handler(req, res) {
  // 1. Meta Webhook Verification (GET)
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).end();
  }

  // 2. Incoming WhatsApp Messages & Auto-Reply (POST)
  if (req.method === "POST") {
    const body = req.body;
    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (message && message.type === "text") {
      const from = message.from;
      const incomingText = message.text.body;

      // Send an automatic reply back via Meta Cloud API
      const response = await fetch(
        `https://facebook.com{process.env.PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: from,
            type: "text",
            text: { body: `Auto-reply: I received your message "${incomingText}"!` },
          }),
        }
      );

      const data = await response.json();
      console.log("Meta reply response:", JSON.stringify(data));
    }

    return res.status(200).end();
  }

  return res.status(405).end();
}

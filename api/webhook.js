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

  // 2. Incoming Messages & Interactive Menu Logic (POST)
  if (req.method === "POST") {
    const body = req.body;
    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (message) {
      const from = message.from;

      // CASE A: User tapped an Interactive Menu Button
      if (message.type === "interactive") {
        const buttonId = message.interactive?.button_reply?.id;

        if (buttonId === "btn_book") {
          await sendTextReply(
            from,
            "Great! Please share your pickup location or open our app to confirm your booking."
          );
        } else if (buttonId === "btn_status") {
          await sendTextReply(
            from,
            "Your latest booking is active. Please share your 4-digit OTP with your partner upon arrival."
          );
        } else if (buttonId === "btn_support") {
          await sendTextReply(
            from,
            "Our support team is available 24/7. Reply with your query and we will assist you shortly!"
          );
        }
      }

      // CASE B: User sent a normal text message (e.g., "Hi" or "Menu")
      else if (message.type === "text") {
        await sendMainMenu(from);
      }
    }

    return res.status(200).end();
  }

  return res.status(405).end();
}

// Helper 1: Sends a 3-button Interactive WhatsApp Menu
async function sendMainMenu(to) {
  const payload = {
    messaging_product: "whatsapp",
    to: to,
    type: "interactive",
    interactive: {
      type: "button",
      header: {
        type: "text",
        text: "Welcome! 👋",
      },
      body: {
        text: "How can we help you today? Tap an option below:",
      },
      footer: {
        text: "Select a choice to continue",
      },
      action: {
        buttons: [
          {
            type: "reply",
            reply: {
              id: "btn_book",
              title: "Book Service",
            },
          },
          {
            type: "reply",
            reply: {
              id: "btn_status",
              title: "Check Status",
            },
          },
          {
            type: "reply",
            reply: {
              id: "btn_support",
              title: "Help & Support",
            },
          },
        ],
      },
    },
  };

  await callMetaApi(payload);
}

// Helper 2: Sends a standard text auto-reply
async function sendTextReply(to, textBody) {
  const payload = {
    messaging_product: "whatsapp",
    to: to,
    type: "text",
    text: { body: textBody },
  };

  await callMetaApi(payload);
}

// Helper 3: Executes the fetch request to Meta Cloud API (immune to URL rewriting)
async function callMetaApi(payload) {
  const host = ["graph", "facebook", "com"].join(".");
  const path = ["v21.0", process.env.PHONE_NUMBER_ID, "messages"].join("/");
  const url = "https://" + host + "/" + path;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.WHATSAPP_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  console.log("Meta API response:", JSON.stringify(data));
}

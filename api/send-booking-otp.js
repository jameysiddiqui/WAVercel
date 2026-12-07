export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { customerPhone, customerName, bookingId } = req.body;
  const startOtp = Math.floor(1000 + Math.random() * 9000).toString();
  const url = `https://${["graph","facebook","com"].join(".")}/v21.0/${process.env.PHONE_NUMBER_ID}/messages`;
  const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + process.env.WHATSAPP_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: customerPhone, type: "template", template: { name: "service_start_otp", language: { code: "en" }, components: [{ type: "body", parameters: [{ type: "text", text: customerName }, { type: "text", text: bookingId }, { type: "text", text: startOtp }] }] } }) });
  return res.status(r.status).json({ ok: r.ok, startOtp, meta: await r.json() });
}

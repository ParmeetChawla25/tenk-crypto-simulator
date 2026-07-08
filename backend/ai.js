// Asks a real AI model for beginner-friendly market insights based on
// today's actual prices, and keeps the latest answer in memory so we don't
// have to call the AI every single time someone opens the Dashboard.

const AI_URL = process.env.AI_GATEWAY_URL;
const AI_KEY = process.env.AI_GATEWAY_KEY;
const AI_MODEL = process.env.AI_MODEL || "gpt-4o";

const FALLBACK_INSIGHTS = {
  overview: "Markets are doing their thing today — check each coin below for a quick take.",
  coinNotes: {
    Bitcoin: "The original cryptocurrency — often a common starting point for beginners.",
    Ethereum: "Widely used and well established, with a bit more day-to-day movement than Bitcoin.",
    Dogecoin: "Prices can swing quickly here — fun to watch, but start small.",
    Litecoin: "Similar personality to Bitcoin, just smaller and a little more active.",
  },
  tip: "You don't have to invest all $10,000 in one coin — spreading it across a few is a common way beginners get comfortable.",
};

let latestInsights = FALLBACK_INSIGHTS;

async function refreshInsights(coinPrices) {
  if (!AI_URL || !AI_KEY || Object.keys(coinPrices).length === 0) return;

  const coinLines = Object.entries(coinPrices)
    .map(([name, info]) => `${name}: $${info.price} (${info.change24h >= 0 ? "+" : ""}${info.change24h?.toFixed(2)}% in the last 24h)`)
    .join("\n");

  const prompt = `You are a friendly guide inside TenK, a crypto investing simulator for total beginners who each start with a pretend $10,000. No jargon, no financial advice, just plain, encouraging, educational language a curious teenager could follow.

Today's real prices:
${coinLines}

Reply with ONLY valid JSON, no markdown fences, in exactly this shape:
{
  "overview": "one or two short sentences summarizing today's market mood in plain language",
  "coinNotes": { "Bitcoin": "one short sentence", "Ethereum": "one short sentence", "Dogecoin": "one short sentence", "Litecoin": "one short sentence" },
  "tip": "one short general beginner investing tip"
}`;

  try {
    const res = await fetch(AI_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${AI_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) throw new Error(`AI gateway responded with ${res.status}`);

    const data = await res.json();
    const parsed = JSON.parse(data.choices[0].message.content);
    latestInsights = parsed;
    console.log("Updated AI insights.");
  } catch (err) {
    console.error("Couldn't refresh AI insights, keeping the last known ones:", err.message);
  }
}

function getInsights() {
  return latestInsights;
}

module.exports = { refreshInsights, getInsights };

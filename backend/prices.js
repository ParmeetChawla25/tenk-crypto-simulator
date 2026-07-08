// Fetches real crypto prices from CoinGecko (a free public price service) and
// keeps the latest copy in memory, so the rest of the server can just ask
// "what's the price right now?" without hitting the internet every time.

const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,dogecoin,litecoin&vs_currencies=usd&include_24hr_change=true";

const idToName = {
  bitcoin: "Bitcoin",
  ethereum: "Ethereum",
  dogecoin: "Dogecoin",
  litecoin: "Litecoin",
};

let latestPrices = {};

async function refreshPrices() {
  try {
    const res = await fetch(COINGECKO_URL);
    if (!res.ok) throw new Error(`CoinGecko responded with ${res.status}`);
    const data = await res.json();

    const next = {};
    for (const [id, name] of Object.entries(idToName)) {
      if (data[id]) {
        next[name] = { price: data[id].usd, change24h: data[id].usd_24h_change };
      }
    }
    if (Object.keys(next).length > 0) {
      latestPrices = next;
      console.log("Updated live prices:", latestPrices);
    }
  } catch (err) {
    console.error("Couldn't fetch live prices, keeping the last known ones:", err.message);
  }
}

function getPrices() {
  return latestPrices;
}

module.exports = { refreshPrices, getPrices };

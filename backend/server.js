// This is the very first, tiniest version of TenK's "brain."
// All it does right now is turn on and say hello — that's it!
// We'll add real logic to it piece by piece.

const express = require("express");
const cors = require("cors");
const db = require("./db");
const { hashPassword, verifyPassword } = require("./auth");
const { refreshPrices, getPrices } = require("./prices");
const { refreshInsights, getInsights } = require("./ai");
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("TenK server is alive! 🎉");
});

// The live coin prices everyone sees and trades against.
app.get("/api/prices", (req, res) => {
  res.json(getPrices());
});

// Real, AI-generated beginner-friendly market insights, refreshed every few minutes.
app.get("/api/insights", (req, res) => {
  res.json(getInsights());
});

// Quick way to peek inside the memory box and confirm it's set up right.
app.get("/health", (req, res) => {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table'")
    .all()
    .map((row) => row.name);
  res.json({ status: "ok", tables });
});

function toPublicUser(row) {
  return { id: row.id, name: row.name, cashBalance: row.cash_balance };
}

// New name + password -> creates a fresh account with $10,000.
// Existing name + matching password -> logs back into that same account.
app.post("/api/login", (req, res) => {
  const name = (req.body?.name || "").trim();
  const password = (req.body?.password || "").trim();

  if (!name || !password) {
    return res.status(400).json({ error: "Name and password are both required." });
  }

  const existing = db.prepare("SELECT * FROM users WHERE name = ?").get(name);

  if (existing) {
    if (!verifyPassword(password, existing.password_hash, existing.password_salt)) {
      return res.status(401).json({ error: "That password doesn't match this name." });
    }
    return res.json({ user: toPublicUser(existing) });
  }

  const { hash, salt } = hashPassword(password);
  const insert = db
    .prepare("INSERT INTO users (name, password_hash, password_salt, cash_balance) VALUES (?, ?, ?, 10000)")
    .run(name, hash, salt);

  db.prepare("INSERT INTO transactions (user_id, type) VALUES (?, 'join')").run(insert.lastInsertRowid);

  const created = db.prepare("SELECT * FROM users WHERE id = ?").get(insert.lastInsertRowid);
  res.json({ user: toPublicUser(created) });
});

function getPortfolio(userId) {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  const holdings = db
    .prepare("SELECT coin_name, coin_symbol, amount, avg_buy_price FROM holdings WHERE user_id = ? AND amount > 0.00000001")
    .all(userId);
  return {
    cashBalance: user.cash_balance,
    holdings: holdings.map((h) => ({
      coinName: h.coin_name,
      coinSymbol: h.coin_symbol,
      amount: h.amount,
      avgBuyPrice: h.avg_buy_price,
    })),
  };
}

// Every buy/sell (and the original "joined TenK" moment) for one user, newest first.
app.get("/api/transactions/:userId", (req, res) => {
  const rows = db
    .prepare(
      "SELECT type, coin_name, coin_symbol, amount, price, created_at FROM transactions WHERE user_id = ? ORDER BY created_at DESC, id DESC"
    )
    .all(req.params.userId);
  res.json({
    transactions: rows.map((r, i) => ({
      id: i,
      type: r.type,
      coinName: r.coin_name,
      coinSymbol: r.coin_symbol,
      amount: r.amount,
      price: r.price,
      createdAt: r.created_at,
    })),
  });
});

// Tells you a user's real cash balance and what real coins they hold.
app.get("/api/portfolio/:userId", (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.userId);
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json(getPortfolio(user.id));
});

// The actual Buy/Sell logic: moves real money between cash and holdings.
// The price always comes from our own live price list, never from the
// browser, so nobody can trade at a price they made up.
app.post("/api/trade", (req, res) => {
  const { userId, type, coinName, coinSymbol, amountUsd } = req.body || {};

  if (!userId || (type !== "buy" && type !== "sell") || !coinName || !amountUsd) {
    return res.status(400).json({ error: "Missing or invalid trade details." });
  }
  if (amountUsd <= 0) {
    return res.status(400).json({ error: "Enter an amount greater than zero." });
  }

  const priceInfo = getPrices()[coinName];
  if (!priceInfo) {
    return res.status(503).json({ error: "We don't have a live price for that coin right now — try again shortly." });
  }
  const price = priceInfo.price;

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  const coinAmount = amountUsd / price;
  const holding = db.prepare("SELECT * FROM holdings WHERE user_id = ? AND coin_name = ?").get(userId, coinName);

  if (type === "buy") {
    if (amountUsd > user.cash_balance) {
      return res.status(400).json({ error: "You don't have that much cash to spend." });
    }
    if (holding) {
      const newAmount = holding.amount + coinAmount;
      const newAvg = (holding.amount * holding.avg_buy_price + coinAmount * price) / newAmount;
      db.prepare("UPDATE holdings SET amount = ?, avg_buy_price = ? WHERE id = ?").run(newAmount, newAvg, holding.id);
    } else {
      db.prepare(
        "INSERT INTO holdings (user_id, coin_symbol, coin_name, amount, avg_buy_price) VALUES (?, ?, ?, ?, ?)"
      ).run(userId, coinSymbol, coinName, coinAmount, price);
    }
    db.prepare("UPDATE users SET cash_balance = cash_balance - ? WHERE id = ?").run(amountUsd, userId);
  } else {
    if (!holding || holding.amount < coinAmount) {
      return res.status(400).json({ error: "You don't own that much to sell." });
    }
    db.prepare("UPDATE holdings SET amount = ? WHERE id = ?").run(holding.amount - coinAmount, holding.id);
    db.prepare("UPDATE users SET cash_balance = cash_balance + ? WHERE id = ?").run(amountUsd, userId);
  }

  db.prepare(
    "INSERT INTO transactions (user_id, type, coin_name, coin_symbol, amount, price) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(userId, type, coinName, coinSymbol, coinAmount, price);

  res.json(getPortfolio(userId));
});

app.listen(PORT, () => {
  console.log(`TenK server is running at http://localhost:${PORT}`);
  refreshPrices().then(() => refreshInsights(getPrices()));
  setInterval(refreshPrices, 60_000);
  setInterval(() => refreshInsights(getPrices()), 5 * 60_000);
});

import React, { useState, useEffect, useMemo } from "react";
import { Coins, Sparkles, TrendingUp, TrendingDown, ArrowRight, ArrowLeft } from "lucide-react";
import { LineChart, Line, AreaChart, Area, YAxis, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

// Turns a handful of mock price points into a smoother, more natural-looking
// trendline by adding extra points in between, with a small deterministic
// wiggle so it reads like a real market chart instead of straight segments.
function makeSmoothSeries(values, riskLevel) {
  const noiseScale = { Low: 0.12, Medium: 0.28, High: 0.5 }[riskLevel] || 0.25;
  const stepsBetween = 6;
  const result = [];
  for (let i = 0; i < values.length - 1; i++) {
    const start = values[i];
    const end = values[i + 1];
    const diff = end - start;
    for (let j = 0; j < stepsBetween; j++) {
      const t = j / stepsBetween;
      const base = start + diff * t;
      const seed = Math.sin((i * 12.9898 + j * 37.719) * 43758.5453) * 43758.5453;
      const wiggle = (seed - Math.floor(seed) - 0.5) * (Math.abs(diff) + start * 0.01) * noiseScale;
      result.push(base + wiggle);
    }
  }
  result.push(values[values.length - 1]);
  return result;
}

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [target, duration]);
  return value;
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center justify-center rounded-full"
        style={{ width: 34, height: 34, background: "rgba(255,255,255,0.9)" }}
      >
        <Coins size={17} color="#0EA5E9" />
      </div>
      <span className="font-display font-bold text-lg" style={{ color: "#0F3D3E" }}>
        TenK
      </span>
    </div>
  );
}

function GlassCard({ children, style = {} }) {
  return (
    <div
      className="rounded-3xl shadow-xl p-6 flex flex-col gap-3"
      style={{
        background: "rgba(255,255,255,0.45)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.4)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const mockHistory = [
  { day: "Mon", value: 10000 },
  { day: "Tue", value: 10050 },
  { day: "Wed", value: 9980 },
  { day: "Thu", value: 10120 },
  { day: "Fri", value: 10080 },
  { day: "Sat", value: 10150 },
  { day: "Today", value: 10150 },
];

const mockCoins = [
  {
    symbol: "\u20BF",
    name: "Bitcoin",
    price: 67240.5,
    change: 1.8,
    risk: "Low",
    aiNote: "Been fairly steady this week — often a common starting point for beginners.",
    history: [66800, 67000, 66950, 67100, 67050, 67200, 67240],
    historyDay: [67100, 67150, 67080, 67200, 67180, 67210, 67190, 67240],
    historyMonth: [64200, 65100, 63800, 66500, 65900, 67240],
  },
  {
    symbol: "\u039E",
    name: "Ethereum",
    price: 3450.2,
    change: -0.6,
    risk: "Medium",
    aiNote: "Moves a bit more than Bitcoin, but still widely used and well established.",
    history: [3500, 3480, 3510, 3460, 3470, 3455, 3450],
    historyDay: [3465, 3440, 3475, 3430, 3460, 3445, 3455, 3450],
    historyMonth: [3200, 3600, 3100, 3550, 3300, 3450],
  },
  {
    symbol: "\u00D0",
    name: "Dogecoin",
    price: 0.14,
    change: 3.2,
    risk: "High",
    aiNote: "Prices can swing quickly — fun to watch, but start with a small amount.",
    history: [0.13, 0.145, 0.128, 0.15, 0.135, 0.148, 0.14],
    historyDay: [0.132, 0.148, 0.129, 0.151, 0.133, 0.146, 0.138, 0.14],
    historyMonth: [0.09, 0.16, 0.08, 0.17, 0.1, 0.14],
  },
  {
    symbol: "\u0141",
    name: "Litecoin",
    price: 82.1,
    change: -1.1,
    risk: "Medium",
    aiNote: "Similar personality to Bitcoin, just smaller and a little more active.",
    history: [83.5, 82.8, 83.2, 81.9, 82.5, 81.7, 82.1],
    historyDay: [83.0, 81.5, 82.8, 81.0, 82.3, 81.6, 82.5, 82.1],
    historyMonth: [75, 88, 72, 85, 78, 82.1],
  },
];

function LoginScreen({ name, setName, password, setPassword, error, loading, onStart }) {
  const count = useCountUp(10000);
  return (
    <div className="w-full mx-4" style={{ maxWidth: 380 }}>
      <GlassCard style={{ padding: 32, alignItems: "center", gap: 24 }}>
        <Logo />
        <div className="text-center">
          <div className="text-xs tracking-wide mb-1" style={{ color: "rgba(15,61,62,0.65)" }}>
            EVERY BEGINNER STARTS WITH
          </div>
          <div className="font-mono-num font-bold" style={{ fontSize: 44, color: "#0F3D3E" }}>
            ${count.toLocaleString()}
          </div>
          <div className="text-sm mt-2" style={{ color: "rgba(15,61,62,0.75)" }}>
            Learn crypto investing. Zero real risk.
          </div>
        </div>
        <div className="w-full flex flex-col gap-3">
          <div>
            <label className="text-xs font-semibold" style={{ color: "rgba(15,61,62,0.8)" }}>
              YOUR NAME
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Asha"
              className="w-full mt-1 border rounded-xl px-3 py-2.5 text-sm"
              style={{
                background: "rgba(255,255,255,0.85)",
                borderColor: error && !name.trim() ? "#DC2626" : "rgba(255,255,255,0.6)",
              }}
            />
          </div>
          <div>
            <label className="text-xs font-semibold" style={{ color: "rgba(15,61,62,0.8)" }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Choose a password"
              className="w-full mt-1 border rounded-xl px-3 py-2.5 text-sm"
              style={{
                background: "rgba(255,255,255,0.85)",
                borderColor: error && !password.trim() ? "#DC2626" : "rgba(255,255,255,0.6)",
              }}
            />
            {error && (
              <div className="text-xs mt-1 font-medium" style={{ color: "#B91C1C" }}>
                {error}
              </div>
            )}
          </div>
          <button
            onClick={onStart}
            disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-bold"
            style={{
              background: "rgba(255,255,255,0.25)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              border: "1.5px solid rgba(15,61,62,0.35)",
              color: "#0F3D3E",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Checking..." : "Start Playing"}
          </button>
          <div className="text-xs text-center leading-relaxed" style={{ color: "rgba(15,61,62,0.65)" }}>
            New name = fresh $10,000.
            <br />
            Used this name + password before? You'll pick up where you left off.
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function WelcomeScreen({ name, onContinue }) {
  return (
    <div className="w-full mx-4" style={{ maxWidth: 380 }}>
      <GlassCard style={{ padding: 32, alignItems: "center", gap: 16, textAlign: "center" }}>
        <div className="text-lg font-semibold" style={{ color: "#0F3D3E" }}>
          Welcome, {name}! \ud83c\udf89
        </div>
        <div className="text-sm" style={{ color: "rgba(15,61,62,0.75)" }}>
          Your $10,000 is ready. Let's take a look at your dashboard.
        </div>
        <button
          onClick={onContinue}
          className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-sm font-bold"
          style={{
            background: "rgba(255,255,255,0.25)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1.5px solid rgba(15,61,62,0.35)",
            color: "#0F3D3E",
          }}
        >
          Go to My Dashboard <ArrowRight size={15} />
        </button>
      </GlassCard>
    </div>
  );
}

function MainNav({ active, onNavigate }) {
  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "portfolio", label: "Portfolio" },
    { id: "history", label: "History" },
  ];
  return (
    <div className="flex gap-1.5">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onNavigate(t.id)}
          className="text-xs font-semibold px-3 py-1.5 rounded-full"
          style={
            active === t.id
              ? { background: "#0F3D3E", color: "#FFFFFF" }
              : { background: "rgba(255,255,255,0.5)", color: "rgba(15,61,62,0.7)" }
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function DashboardScreen({ name, portfolio, coins, insights, onSelectCoin, onNavigate }) {
  const holdingsValue = portfolio.holdings.reduce((sum, h) => {
    const meta = coins.find((c) => c.name === h.coinName);
    return sum + (meta ? h.amount * meta.price : 0);
  }, 0);
  const total = portfolio.cashBalance + holdingsValue;
  const changePct = (((total - 10000) / 10000) * 100).toFixed(2);
  const isUp = total >= 10000;

  return (
    <div className="w-full mx-4 flex flex-col gap-4" style={{ maxWidth: 440 }}>
      <div className="flex items-center justify-between px-1">
        <MainNav active="dashboard" onNavigate={onNavigate} />
        <div
          className="text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: "rgba(255,255,255,0.5)", color: "#0F3D3E" }}
        >
          Day 1
        </div>
      </div>
      <div className="text-sm font-semibold px-1" style={{ color: "#0F3D3E" }}>
        Hi, {name} \ud83d\udc4b
      </div>

      <GlassCard>
        <div className="text-xs tracking-wide" style={{ color: "rgba(15,61,62,0.65)" }}>
          YOUR PORTFOLIO
        </div>
        <div className="flex items-end justify-between">
          <div className="font-mono-num font-bold" style={{ fontSize: 34, color: "#0F3D3E" }}>
            ${total.toLocaleString()}
          </div>
          <div
            className="flex items-center gap-1 text-xs font-semibold mb-1"
            style={{ color: isUp ? "#047857" : "#B91C1C" }}
          >
            {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {changePct}%
          </div>
        </div>
        <div style={{ height: 70 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockHistory}>
              <Line type="monotone" dataKey="value" stroke="#0F3D3E" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          This total is real \u2014 the trend line above is still a preview.
        </div>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={16} color="#0F3D3E" />
            <div className="text-sm font-semibold" style={{ color: "#0F3D3E" }}>
              AI Suggestions Corner
            </div>
          </div>
          <div
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.5)", color: "rgba(15,61,62,0.65)" }}
          >
            Updated today
          </div>
        </div>

        <div className="text-sm leading-relaxed" style={{ color: "rgba(15,61,62,0.85)" }}>
          {insights.overview}
        </div>

        <div className="flex flex-col gap-2">
          {coins.map((c) => {
            const riskColors = {
              Low: { bg: "rgba(4,120,87,0.12)", text: "#047857" },
              Medium: { bg: "rgba(217,119,6,0.15)", text: "#B45309" },
              High: { bg: "rgba(185,28,28,0.12)", text: "#B91C1C" },
            }[c.risk];
            const sparkData = c.history.map((v, i) => ({ i, v }));
            return (
              <div
                key={c.name}
                className="flex flex-col gap-1.5 rounded-xl px-3 py-2.5"
                style={{ background: "rgba(255,255,255,0.35)" }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap"
                      style={{ background: riskColors.bg, color: riskColors.text }}
                    >
                      {c.risk} risk
                    </div>
                    <span className="text-xs font-semibold" style={{ color: "#0F3D3E" }}>
                      {c.name}
                    </span>
                  </div>
                  <div style={{ width: 64, height: 26 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sparkData}>
                        <Line type="monotone" dataKey="v" stroke={riskColors.text} strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="text-xs leading-relaxed" style={{ color: "rgba(15,61,62,0.8)" }}>
                  {insights.coinNotes[c.name] || c.aiNote}
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="rounded-xl px-3 py-2.5 flex items-start gap-2"
          style={{ background: "rgba(255,255,255,0.5)" }}
        >
          <span style={{ fontSize: 15 }}>💡</span>
          <div className="text-xs leading-relaxed" style={{ color: "rgba(15,61,62,0.85)" }}>
            <span className="font-semibold">Tip of the day:</span> {insights.tip}
          </div>
        </div>

        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          These insights are written by a real AI, refreshed every few minutes.
        </div>
      </GlassCard>

      <GlassCard>
        <div className="text-xs tracking-wide mb-1" style={{ color: "rgba(15,61,62,0.65)" }}>
          CRYPTOCURRENCIES
        </div>
        <div className="flex flex-col gap-2">
          {coins.map((c) => (
            <button
              key={c.name}
              onClick={() => onSelectCoin(c)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-left"
              style={{ background: "rgba(255,255,255,0.4)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center rounded-full font-bold"
                  style={{ width: 30, height: 30, background: "rgba(255,255,255,0.7)", color: "#0F3D3E" }}
                >
                  {c.symbol}
                </div>
                <div className="text-sm font-medium" style={{ color: "#0F3D3E" }}>
                  {c.name}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-mono-num font-semibold" style={{ color: "#0F3D3E" }}>
                  ${c.price.toLocaleString()}
                </div>
                <div
                  className="text-xs font-medium flex items-center justify-end gap-0.5"
                  style={{ color: c.change >= 0 ? "#047857" : "#B91C1C" }}
                >
                  {c.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {Math.abs(c.change)}%
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          Live prices, updated about every minute. Tap a coin to see more and buy or sell.
        </div>
      </GlassCard>
    </div>
  );
}

function AllocationDonut({ data }) {
  return (
    <div style={{ width: 92, height: 92, flexShrink: 0 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            innerRadius={30}
            outerRadius={44}
            startAngle={90}
            endAngle={-270}
            stroke="none"
          >
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function PortfolioScreen({ name, portfolio, coins, onSelectCoin, onNavigate }) {
  const palette = ["#0EA5E9", "#34D399", "#F59E0B", "#A855F7"];
  const holdingsWithValue = portfolio.holdings
    .map((h, i) => {
      const meta = coins.find((c) => c.name === h.coinName);
      if (!meta) return null;
      return {
        coin: meta,
        amount: h.amount,
        avgBuyPrice: h.avgBuyPrice,
        value: h.amount * meta.price,
        color: palette[i % palette.length],
      };
    })
    .filter(Boolean);
  const holdingsTotal = holdingsWithValue.reduce((sum, h) => sum + h.value, 0);
  const cash = portfolio.cashBalance;
  const total = cash + holdingsTotal;
  const gainPct = (((total - 10000) / 10000) * 100).toFixed(2);
  const isUp = total >= 10000;
  const money = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

  const allocation = [
    { label: "Cash", value: cash, color: "rgba(15,61,62,0.28)" },
    ...holdingsWithValue.map((h) => ({ label: h.coin.name, value: h.value, color: h.color })),
  ].map((d) => ({ ...d, pct: total > 0 ? ((d.value / total) * 100).toFixed(1) : "0.0" }));

  return (
    <div className="w-full mx-4 flex flex-col gap-4" style={{ maxWidth: 440 }}>
      <div className="flex items-center justify-between px-1">
        <MainNav active="portfolio" onNavigate={onNavigate} />
        <div
          className="text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: "rgba(255,255,255,0.5)", color: "#0F3D3E" }}
        >
          Day 1
        </div>
      </div>
      <div className="text-sm font-semibold px-1" style={{ color: "#0F3D3E" }}>
        {name}'s Portfolio
      </div>

      <GlassCard>
        <div className="text-xs tracking-wide" style={{ color: "rgba(15,61,62,0.65)" }}>
          TOTAL PORTFOLIO VALUE
        </div>
        <div className="flex items-center gap-4">
          <AllocationDonut data={allocation} />
          <div className="flex-1 min-w-0">
            <div className="font-mono-num font-bold" style={{ fontSize: 30, color: "#0F3D3E" }}>
              ${money(total)}
            </div>
            <div
              className="flex items-center gap-1 text-xs font-semibold mb-2"
              style={{ color: isUp ? "#047857" : "#B91C1C" }}
            >
              {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {gainPct}% since $10,000
            </div>
            <div className="flex flex-col gap-1">
              {allocation.map((d) => (
                <div key={d.label} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 9999,
                        background: d.color,
                        display: "inline-block",
                      }}
                    />
                    <span style={{ color: "rgba(15,61,62,0.75)" }}>{d.label}</span>
                  </div>
                  <span style={{ color: "#0F3D3E", fontWeight: 600 }}>
                    ${money(d.value)} · {d.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <div className="text-xs tracking-wide mb-1" style={{ color: "rgba(15,61,62,0.65)" }}>
          YOUR HOLDINGS
        </div>
        {holdingsWithValue.length === 0 ? (
          <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
            You don't own any coins yet. Head to the Dashboard to buy your first one!
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {holdingsWithValue.map((h) => {
              const pctOfPortfolio = total > 0 ? (h.value / total) * 100 : 0;
              const coinGainPct = (((h.coin.price - h.avgBuyPrice) / h.avgBuyPrice) * 100).toFixed(2);
              const coinIsUp = h.coin.price >= h.avgBuyPrice;
              return (
                <button
                  key={h.coin.name}
                  onClick={() => onSelectCoin(h.coin)}
                  className="flex flex-col gap-2 rounded-xl px-3 py-2.5 text-left"
                  style={{ background: "rgba(255,255,255,0.4)" }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center justify-center rounded-full font-bold"
                        style={{ width: 30, height: 30, background: "rgba(255,255,255,0.7)", color: "#0F3D3E" }}
                      >
                        {h.coin.symbol}
                      </div>
                      <div>
                        <div className="text-sm font-medium" style={{ color: "#0F3D3E" }}>
                          {h.coin.name}
                        </div>
                        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
                          {h.amount} {h.coin.name}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono-num font-semibold" style={{ color: "#0F3D3E" }}>
                        ${money(h.value)}
                      </div>
                      <div
                        className="text-xs font-medium flex items-center justify-end gap-0.5"
                        style={{ color: coinIsUp ? "#047857" : "#B91C1C" }}
                      >
                        {coinIsUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {Math.abs(coinGainPct)}%
                      </div>
                    </div>
                  </div>
                  <div style={{ height: 5, borderRadius: 9999, background: "rgba(255,255,255,0.5)", overflow: "hidden" }}>
                    <div style={{ width: `${pctOfPortfolio}%`, height: "100%", background: h.color }} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          These are your real holdings \u2014 they update the moment you buy or sell.
        </div>
      </GlassCard>
    </div>
  );
}

const coinColorMap = { Bitcoin: "#0EA5E9", Ethereum: "#34D399", Dogecoin: "#F59E0B", Litecoin: "#A855F7" };

const activityByRange = {
  day: [50, 120, 90, 200, 150, 260, 210, 300],
  week: [200, 450, 300, 600, 500, 750, 620],
  month: [800, 1600, 1200, 2400, 2000, 2800],
};

// SQLite stores "join" moments and buys/sells with a UTC timestamp like
// "2026-07-08 14:26:06" \u2014 this turns that into a friendly "3 days ago" label.
function daysAgoLabel(createdAt) {
  const created = new Date(createdAt.replace(" ", "T") + "Z");
  const diffDays = Math.floor((Date.now() - created.getTime()) / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

function HistoryScreen({ name, transactions, onNavigate }) {
  const [range, setRange] = useState("week");
  const money = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

  const RANGES = [
    { id: "day", label: "1D", full: "Day over day" },
    { id: "week", label: "1W", full: "Week over week" },
    { id: "month", label: "1M", full: "Month over month" },
  ];

  const activeActivity = activityByRange[range];
  const smoothActivity = useMemo(() => makeSmoothSeries(activeActivity, "Medium"), [activeActivity]);
  const activitySpark = smoothActivity.map((v, i) => ({ i, v }));

  const totalBought = transactions.filter((t) => t.type === "buy").reduce((s, t) => s + t.amount * t.price, 0);
  const totalSold = transactions.filter((t) => t.type === "sell").reduce((s, t) => s + t.amount * t.price, 0);
  const netInvested = totalBought - totalSold;

  const grouped = transactions.reduce((acc, t) => {
    const when = daysAgoLabel(t.createdAt);
    if (!acc[when]) acc[when] = [];
    acc[when].push(t);
    return acc;
  }, {});

  return (
    <div className="w-full mx-4 flex flex-col gap-4" style={{ maxWidth: 440 }}>
      <div className="flex items-center justify-between px-1">
        <MainNav active="history" onNavigate={onNavigate} />
        <div
          className="text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: "rgba(255,255,255,0.5)", color: "#0F3D3E" }}
        >
          Day 1
        </div>
      </div>
      <div className="text-sm font-semibold px-1" style={{ color: "#0F3D3E" }}>
        Activity History
      </div>

      <GlassCard>
        <div className="flex items-center justify-between">
          <div className="text-xs tracking-wide" style={{ color: "rgba(15,61,62,0.65)" }}>
            YOUR ACTIVITY TREND
          </div>
          <div className="flex gap-1.5">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={
                  range === r.id
                    ? { background: "#0F3D3E", color: "#FFFFFF" }
                    : { background: "rgba(255,255,255,0.5)", color: "rgba(15,61,62,0.7)" }
                }
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ height: 110 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activitySpark} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0EA5E9" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={["dataMin", "dataMax"]} />
              <Area
                type="monotone"
                dataKey="v"
                stroke="#0EA5E9"
                strokeWidth={2.5}
                fill="url(#activityFill)"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          {RANGES.find((r) => r.id === range).full} \u2014 how much you've been buying and selling.
        </div>

        <div className="flex gap-2 mt-1">
          <div className="flex-1 rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.45)" }}>
            <div className="text-xs" style={{ color: "rgba(15,61,62,0.6)" }}>
              Bought
            </div>
            <div className="text-sm font-mono-num font-bold" style={{ color: "#0F3D3E" }}>
              ${money(totalBought)}
            </div>
          </div>
          <div className="flex-1 rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.45)" }}>
            <div className="text-xs" style={{ color: "rgba(15,61,62,0.6)" }}>
              Sold
            </div>
            <div className="text-sm font-mono-num font-bold" style={{ color: "#047857" }}>
              ${money(totalSold)}
            </div>
          </div>
          <div className="flex-1 rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.45)" }}>
            <div className="text-xs" style={{ color: "rgba(15,61,62,0.6)" }}>
              Net invested
            </div>
            <div className="text-sm font-mono-num font-bold" style={{ color: "#0F3D3E" }}>
              ${money(netInvested)}
            </div>
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <div className="flex items-center justify-between mb-1">
          <div className="text-xs tracking-wide" style={{ color: "rgba(15,61,62,0.65)" }}>
            ALL ACTIVITY
          </div>
          <div className="text-xs" style={{ color: "rgba(15,61,62,0.45)" }}>
            Scroll for your full history
          </div>
        </div>
        <div
          className="flex flex-col gap-4"
          style={{ maxHeight: 340, overflowY: "auto", paddingRight: 4 }}
        >
          {Object.entries(grouped).map(([when, txns]) => (
            <div key={when} className="flex flex-col gap-2">
              <div className="text-xs font-semibold" style={{ color: "rgba(15,61,62,0.55)" }}>
                {when.toUpperCase()}
              </div>
              {txns.map((t) => {
                if (t.type === "join") {
                  return (
                    <div
                      key={t.id}
                      className="flex items-center gap-3 rounded-xl px-3 py-3"
                      style={{ background: "rgba(255,255,255,0.55)", border: "1px dashed rgba(15,61,62,0.3)" }}
                    >
                      <div
                        className="flex items-center justify-center rounded-full"
                        style={{ width: 32, height: 32, background: "rgba(255,255,255,0.8)", fontSize: 16 }}
                      >
                        \ud83c\udf89
                      </div>
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "#0F3D3E" }}>
                          Joined TenK
                        </div>
                        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
                          Started with $10,000 to invest \u2014 this is where your journey begins!
                        </div>
                      </div>
                    </div>
                  );
                }
                const total = t.amount * t.price;
                const isBuy = t.type === "buy";
                const coinColor = coinColorMap[t.coinName] || "#0F3D3E";
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5"
                    style={{ background: "rgba(255,255,255,0.4)", borderLeft: `3px solid ${coinColor}` }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center justify-center rounded-full font-bold"
                        style={{ width: 32, height: 32, background: coinColor, color: "#FFFFFF" }}
                      >
                        {t.coinSymbol}
                      </div>
                      <div>
                        <div className="text-sm font-medium" style={{ color: "#0F3D3E" }}>
                          {isBuy ? "Bought" : "Sold"} {t.coinName}
                        </div>
                        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
                          {t.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} @ $
                          {t.price.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div
                      className="text-sm font-mono-num font-semibold"
                      style={{ color: isBuy ? "#0F3D3E" : "#047857" }}
                    >
                      {isBuy ? "\u2212" : "+"}${money(total)}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="text-xs mt-3" style={{ color: "rgba(15,61,62,0.5)" }}>
          This is your real activity \u2014 Bought/Sold/Net above are real too. The trend line is still a preview.
        </div>
      </GlassCard>
    </div>
  );
}

function CoinDetailScreen({ coin, ownedAmount, onTrade, onBack }) {
  const [mode, setMode] = useState(null);
  const [amount, setAmount] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [tradeError, setTradeError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [range, setRange] = useState("week");

  const RANGES = [
    { id: "day", label: "1D", full: "Day over day" },
    { id: "week", label: "1W", full: "Week over week" },
    { id: "month", label: "1M", full: "Month over month" },
  ];
  const activeHistory = range === "day" ? coin.historyDay : range === "month" ? coin.historyMonth : coin.history;
  const smoothSeries = useMemo(() => makeSmoothSeries(activeHistory, coin.risk), [activeHistory, coin.risk]);
  const sparkData = smoothSeries.map((v, i) => ({ i, v }));
  const trendUp = activeHistory[activeHistory.length - 1] >= activeHistory[0];
  const trendColor = trendUp ? "#047857" : "#B91C1C";
  const isUp = coin.change >= 0;

  function openMode(m) {
    setMode(m);
    setAmount("");
    setConfirmed(false);
    setTradeError("");
  }

  async function confirmOrder() {
    const amountUsd = Number(amount);
    if (!amount || amountUsd <= 0) return;
    setSubmitting(true);
    setTradeError("");
    const result = await onTrade({
      type: mode,
      coinName: coin.name,
      coinSymbol: coin.symbol,
      amountUsd,
    });
    setSubmitting(false);
    if (!result.ok) {
      setTradeError(result.error);
      return;
    }
    setConfirmed(true);
  }

  return (
    <div className="w-full mx-4 flex flex-col gap-4" style={{ maxWidth: 440 }}>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm font-medium self-start"
        style={{ color: "#0F3D3E" }}
      >
        <ArrowLeft size={15} /> Back to Dashboard
      </button>

      <GlassCard>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-full font-bold"
              style={{ width: 40, height: 40, background: "rgba(255,255,255,0.7)", color: "#0F3D3E", fontSize: 18 }}
            >
              {coin.symbol}
            </div>
            <div>
              <div className="text-sm font-semibold" style={{ color: "#0F3D3E" }}>
                {coin.name}
              </div>
              <div className="text-xs" style={{ color: "rgba(15,61,62,0.6)" }}>
                {coin.risk} risk
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono-num font-bold" style={{ fontSize: 22, color: "#0F3D3E" }}>
              ${coin.price.toLocaleString()}
            </div>
            <div
              className="flex items-center justify-end gap-1 text-xs font-semibold"
              style={{ color: isUp ? "#047857" : "#B91C1C" }}
            >
              {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {Math.abs(coin.change)}%
            </div>
          </div>
        </div>
        <div className="flex gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full"
              style={
                range === r.id
                  ? { background: "#0F3D3E", color: "#FFFFFF" }
                  : { background: "rgba(255,255,255,0.5)", color: "rgba(15,61,62,0.7)" }
              }
            >
              {r.label}
            </button>
          ))}
        </div>
        <div style={{ height: 170 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData} margin={{ top: 10, right: 6, left: 6, bottom: 0 }}>
              <defs>
                <linearGradient id={`trendFill-${coin.name}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={trendColor} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={trendColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={["dataMin", "dataMax"]} />
              <Area
                type="monotone"
                dataKey="v"
                stroke={trendColor}
                strokeWidth={2.75}
                fill={`url(#trendFill-${coin.name})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          {RANGES.find((r) => r.id === range).full} \u2014 the price above is live; this chart shape is still a preview.
        </div>
      </GlassCard>

      <GlassCard>
        <div className="text-xs tracking-wide" style={{ color: "rgba(15,61,62,0.65)" }}>
          YOU OWN
        </div>
        <div className="font-mono-num font-bold" style={{ fontSize: 20, color: "#0F3D3E" }}>
          {ownedAmount.toLocaleString(undefined, { maximumFractionDigits: 6 })} {coin.name}
        </div>
        <div className="text-xs" style={{ color: "rgba(15,61,62,0.5)" }}>
          {ownedAmount > 0
            ? `Worth about $${(ownedAmount * coin.price).toLocaleString(undefined, { maximumFractionDigits: 2 })} right now.`
            : "You haven't bought any yet."}
        </div>

        <div className="flex gap-2 mt-1">
          <button
            onClick={() => openMode("buy")}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold"
            style={{ background: "rgba(4,120,87,0.15)", color: "#047857", border: "1.5px solid rgba(4,120,87,0.35)" }}
          >
            Buy
          </button>
          <button
            onClick={() => openMode("sell")}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold"
            style={{ background: "rgba(185,28,28,0.1)", color: "#B91C1C", border: "1.5px solid rgba(185,28,28,0.3)" }}
          >
            Sell
          </button>
        </div>

        {mode && !confirmed && (
          <div className="flex flex-col gap-2 mt-2 rounded-xl p-3" style={{ background: "rgba(255,255,255,0.5)" }}>
            <div className="text-xs font-semibold" style={{ color: "#0F3D3E" }}>
              How much would you like to {mode}?
            </div>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              placeholder="Amount in $"
              className="w-full border rounded-xl px-3 py-2 text-sm"
              style={{ background: "rgba(255,255,255,0.9)", borderColor: "rgba(255,255,255,0.6)" }}
            />
            {tradeError && (
              <div className="text-xs font-medium" style={{ color: "#B91C1C" }}>
                {tradeError}
              </div>
            )}
            <button
              onClick={confirmOrder}
              disabled={submitting}
              className="py-2 rounded-xl text-sm font-bold"
              style={{
                background: "rgba(255,255,255,0.6)",
                color: "#0F3D3E",
                border: "1.5px solid rgba(15,61,62,0.3)",
                opacity: submitting ? 0.6 : 1,
              }}
            >
              {submitting ? "Working..." : `Confirm ${mode === "buy" ? "Purchase" : "Sale"}`}
            </button>
          </div>
        )}

        {confirmed && (
          <div className="mt-2 rounded-xl p-3 text-xs" style={{ background: "rgba(4,120,87,0.12)", color: "#047857" }}>
            Done! Your real balance and holdings just updated.
          </div>
        )}
      </GlassCard>
    </div>
  );
}

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export default function App() {
  const [screen, setScreen] = useState("login");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState({ cashBalance: 10000, holdings: [] });
  const [transactions, setTransactions] = useState([]);
  const [selectedCoinName, setSelectedCoinName] = useState(null);
  const [livePrices, setLivePrices] = useState({});
  const [insights, setInsights] = useState({
    overview: "Getting today's insights ready...",
    coinNotes: {},
    tip: "You don't have to invest all $10,000 in one coin — spreading it across a few is a common way beginners get comfortable.",
  });

  const coins = useMemo(
    () =>
      mockCoins.map((c) => {
        const live = livePrices[c.name];
        return live ? { ...c, price: live.price, change: live.change24h } : c;
      }),
    [livePrices]
  );
  const selectedCoin = coins.find((c) => c.name === selectedCoinName) || null;

  useEffect(() => {
    async function loadPrices() {
      try {
        const res = await fetch(`${API_BASE}/api/prices`);
        if (res.ok) {
          const data = await res.json();
          if (Object.keys(data).length > 0) setLivePrices(data);
        }
      } catch (err) {
        // Keep showing whatever prices we already have.
      }
    }
    loadPrices();
    const interval = setInterval(loadPrices, 30_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function loadInsights() {
      try {
        const res = await fetch(`${API_BASE}/api/insights`);
        if (res.ok) setInsights(await res.json());
      } catch (err) {
        // Keep showing whatever insights we already have.
      }
    }
    loadInsights();
    const interval = setInterval(loadInsights, 60_000);
    return () => clearInterval(interval);
  }, []);

  async function refreshPortfolio(userId) {
    const res = await fetch(`${API_BASE}/api/portfolio/${userId}`);
    if (res.ok) setPortfolio(await res.json());
  }

  async function refreshTransactions(userId) {
    const res = await fetch(`${API_BASE}/api/transactions/${userId}`);
    if (res.ok) setTransactions((await res.json()).transactions);
  }

  async function handleTrade(trade) {
    try {
      const res = await fetch(`${API_BASE}/api/trade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, ...trade }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || "Trade failed." };
      setPortfolio(data);
      await refreshTransactions(user.id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: "Can't reach the server." };
    }
  }

  async function handleStart() {
    if (!name.trim()) {
      setError("Type a name first \u2014 even a silly one works!");
      return;
    }
    if (!password.trim()) {
      setError("Add a password too \u2014 so only you can log back in.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong \u2014 please try again.");
        return;
      }
      setUser(data.user);
      await Promise.all([refreshPortfolio(data.user.id), refreshTransactions(data.user.id)]);
      setScreen("welcome");
    } catch (err) {
      setError("Can't reach the server \u2014 make sure it's running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center py-10"
      style={{
        background: "linear-gradient(135deg, #0EA5E9 0%, #22D3B8 50%, #34D399 100%)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@600&display=swap');
        .font-display { font-family: 'Sora', sans-serif; }
        .font-mono-num { font-family: 'JetBrains Mono', monospace; }
      `}</style>
      {screen === "login" && (
        <LoginScreen
          name={name}
          setName={setName}
          password={password}
          setPassword={setPassword}
          error={error}
          loading={loading}
          onStart={handleStart}
        />
      )}
      {screen === "welcome" && <WelcomeScreen name={user?.name || name} onContinue={() => setScreen("dashboard")} />}
      {screen === "dashboard" && (
        <DashboardScreen
          name={user?.name || name}
          portfolio={portfolio}
          coins={coins}
          insights={insights}
          onNavigate={setScreen}
          onSelectCoin={(c) => {
            setSelectedCoinName(c.name);
            setScreen("coinDetail");
          }}
        />
      )}
      {screen === "portfolio" && (
        <PortfolioScreen
          name={user?.name || name}
          portfolio={portfolio}
          coins={coins}
          onNavigate={setScreen}
          onSelectCoin={(c) => {
            setSelectedCoinName(c.name);
            setScreen("coinDetail");
          }}
        />
      )}
      {screen === "history" && (
        <HistoryScreen name={user?.name || name} transactions={transactions} onNavigate={setScreen} />
      )}
      {screen === "coinDetail" && selectedCoin && (
        <CoinDetailScreen
          coin={selectedCoin}
          ownedAmount={portfolio.holdings.find((h) => h.coinName === selectedCoin.name)?.amount || 0}
          onTrade={handleTrade}
          onBack={() => setScreen("dashboard")}
        />
      )}
    </div>
  );
}

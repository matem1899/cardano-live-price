/**
 * refresh.js
 * Polls /api/ticker and /api/orderbook every 15 seconds.
 * Updates price cards, the tick chart, and the order book charts
 * without a full page reload.
 */

const REFRESH_MS    = 15000;
const MAX_TICK_PTS  = 30;

async function fetchJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`Fetch failed (${url}):`, err.message);
    return null;
  }
}

/* ── DOM helpers ─────────────────────────────────────────── */
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ── Update price cards ──────────────────────────────────── */
function updateCards(data) {
  const { price, timestamp } = data;

  setText("priceUsd", `$${price.usd.toFixed(4)}`);

  // 24h change badge
  const changeEl = document.getElementById("change24h");
  if (changeEl) {
    const pct   = price.usd_24h_change.toFixed(2);
    const arrow = price.usd_24h_change >= 0 ? "▲" : "▼";
    changeEl.textContent = `${arrow} ${Math.abs(pct)}% (24h)`;
    changeEl.className = `card-change ${price.usd_24h_change >= 0 ? "positive" : "negative"}`;
  }

  setText("priceBtc", `₿ ${price.btc.toFixed(8)}`);
  setText("priceEth", `Ξ ${price.eth.toFixed(6)}`);

  // Volume
  setText("vol24h", `$${(price.usd_24h_vol / 1_000_000).toFixed(1)}M`);

  // Timestamp
  const luEl = document.getElementById("lastUpdated");
  if (luEl) luEl.textContent = new Date(timestamp).toUTCString();
}

/* ── Append a point to the live tick chart ───────────────── */
function updateTickChart(price) {
  const chart = window.tickChart;
  if (!chart) return;

  chart.data.labels.push(new Date().toLocaleTimeString());
  chart.data.datasets[0].data.push(parseFloat(price));

  if (chart.data.labels.length > MAX_TICK_PTS) {
    chart.data.labels.shift();
    chart.data.datasets[0].data.shift();
  }
  chart.update();
}

/* ── Rebuild order book charts ───────────────────────────── */
function updateOrderBookCharts(ob) {
  if (!ob || !ob.bids || !ob.asks) return;

  const bidPrices = ob.bids.map((b) => parseFloat(b.px).toFixed(4));
  const bidQtys   = ob.bids.map((b) => parseFloat(b.qty).toFixed(2));
  const askPrices = ob.asks.map((a) => parseFloat(a.px).toFixed(4));
  const askQtys   = ob.asks.map((a) => parseFloat(a.qty).toFixed(2));

  let c = 0;
  const cumBids = ob.bids.map((b) => { c += parseFloat(b.qty); return c.toFixed(2); });
  c = 0;
  const cumAsks = ob.asks.map((a) => { c += parseFloat(a.qty); return c.toFixed(2); });

  const dc = window.depthChart;
  if (dc) {
    dc.data.labels = [...bidPrices.slice().reverse(), ...askPrices];
    dc.data.datasets[0].data = [...cumBids.slice().reverse(), ...new Array(askPrices.length).fill(null)];
    dc.data.datasets[1].data = [...new Array(bidPrices.length).fill(null), ...cumAsks];
    dc.update();
  }

  const vc = window.volumeChart;
  if (vc) {
    vc.data.labels = [...bidPrices, ...askPrices];
    vc.data.datasets[0].data = [...bidQtys, ...new Array(askPrices.length).fill(0)];
    vc.data.datasets[1].data = [...new Array(bidPrices.length).fill(0), ...askQtys];
    vc.update();
  }
}

/* ── Main refresh loop ───────────────────────────────────── */
async function refresh() {
  const [ticker, orderBook] = await Promise.all([
    fetchJson("/api/ticker"),
    fetchJson("/api/orderbook"),
  ]);

  if (ticker) {
    updateCards(ticker);
    updateTickChart(ticker.price.usd);
  }

  if (orderBook) {
    updateOrderBookCharts(orderBook);
  }
}

setInterval(refresh, REFRESH_MS);

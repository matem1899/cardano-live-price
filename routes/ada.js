/**
 * ADA routes
 * Handles all requests related to Cardano price data.
 *
 * Primary price data : CoinGecko public API (no key required, real prices)
 * Order book data    : Blockchain.com Exchange API (ADA-USD pair)
 */

const express = require("express");
const axios = require("axios");

const router = express.Router();

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
const BLOCKCHAIN_BASE = "https://api.blockchain.com/v3/exchange";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Fetch live ADA price, 24h stats, and BTC/ETH cross rates from CoinGecko.
 * Returns null on error.
 */
async function fetchCoinGeckoPrice() {
  try {
    const { data } = await axios.get(`${COINGECKO_BASE}/simple/price`, {
      params: {
        ids: "cardano",
        vs_currencies: "usd,btc,eth",
        include_24hr_change: true,
        include_24hr_vol: true,
        include_high_low: true,
      },
    });
    return data.cardano || null;
  } catch (err) {
    console.error("Error fetching CoinGecko price:", err.message);
    return null;
  }
}

/**
 * Fetch 24h hourly price history from CoinGecko (used for the sparkline chart).
 * Returns array of [timestamp, price] pairs.
 */
async function fetchPriceHistory() {
  try {
    const { data } = await axios.get(
      `${COINGECKO_BASE}/coins/cardano/market_chart`,
      { params: { vs_currency: "usd", days: 1, interval: "hourly" } }
    );
    return data.prices || [];
  } catch (err) {
    console.error("Error fetching price history:", err.message);
    return [];
  }
}

/**
 * Fetch the order book (bids/asks) for ADA-USD from Blockchain.com.
 * depth controls how many levels to return.
 */
async function fetchOrderBook(depth = 10) {
  try {
    const { data } = await axios.get(`${BLOCKCHAIN_BASE}/l2/ADA-USD`);
    return {
      bids: (data.bids || []).slice(0, depth),
      asks: (data.asks || []).slice(0, depth),
    };
  } catch (err) {
    console.error("Error fetching order book:", err.message);
    return { bids: [], asks: [] };
  }
}

// ─── Routes ──────────────────────────────────────────────────────────────────

/**
 * GET /
 * Main dashboard — price cards, charts, order book, analysis.
 */
router.get("/", async (_req, res) => {
  try {
    // Fetch all data concurrently
    const [price, history, orderBook] = await Promise.all([
      fetchCoinGeckoPrice(),
      fetchPriceHistory(),
      fetchOrderBook(),
    ]);

    // If CoinGecko is unreachable show an error page
    if (!price) {
      return res.status(503).render("error", {
        message: "Unable to reach the price API. Please try again later.",
        status: 503,
      });
    }

    // Build order book chart arrays
    const bidPrices = orderBook.bids.map((b) => parseFloat(b.px).toFixed(4));
    const bidQtys   = orderBook.bids.map((b) => parseFloat(b.qty).toFixed(2));
    const askPrices = orderBook.asks.map((a) => parseFloat(a.px).toFixed(4));
    const askQtys   = orderBook.asks.map((a) => parseFloat(a.qty).toFixed(2));

    let cumBid = 0;
    const cumBids = orderBook.bids.map((b) => { cumBid += parseFloat(b.qty); return cumBid.toFixed(2); });
    let cumAsk = 0;
    const cumAsks = orderBook.asks.map((a) => { cumAsk += parseFloat(a.qty); return cumAsk.toFixed(2); });

    // Sparkline: last 24 hourly prices as [label, value] pairs
    const sparkLabels = history.map(([ts]) =>
      new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
    const sparkPrices = history.map(([, p]) => parseFloat(p.toFixed(6)));

    res.render("index", {
      price,
      orderBook,
      bidPrices: JSON.stringify(bidPrices),
      bidQtys:   JSON.stringify(bidQtys),
      askPrices: JSON.stringify(askPrices),
      askQtys:   JSON.stringify(askQtys),
      cumBids:   JSON.stringify(cumBids),
      cumAsks:   JSON.stringify(cumAsks),
      sparkLabels: JSON.stringify(sparkLabels),
      sparkPrices: JSON.stringify(sparkPrices),
      lastUpdated: new Date().toUTCString(),
    });
  } catch (err) {
    console.error("Unexpected error on GET /:", err.message);
    res.status(500).render("error", { message: "An unexpected error occurred.", status: 500 });
  }
});

/**
 * GET /api/ticker
 * JSON — live price data. Used by the client-side auto-refresh.
 */
router.get("/api/ticker", async (_req, res) => {
  try {
    const price = await fetchCoinGeckoPrice();
    if (!price) return res.status(503).json({ error: "API unavailable" });
    res.json({ price, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error("Error in /api/ticker:", err.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/orderbook
 * JSON — current ADA-USD order book. Used by the chart refresh.
 */
router.get("/api/orderbook", async (_req, res) => {
  try {
    const orderBook = await fetchOrderBook();
    res.json({ ...orderBook, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error("Error in /api/orderbook:", err.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

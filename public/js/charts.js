/**
 * charts.js
 * Initialises all Chart.js charts using data injected from the server.
 *
 * Charts:
 *   historyChart — 24h hourly price sparkline (CoinGecko)
 *   depthChart   — cumulative bid/ask depth (Blockchain.com order book)
 *   volumeChart  — order volume per price level
 *   tickChart    — live tick feed (populated by refresh.js)
 */

Chart.defaults.color = "#8b949e";
Chart.defaults.borderColor = "#30363d";

/* ── 1. 24h Price History ────────────────────────────────── */
const histCtx = document.getElementById("historyChart").getContext("2d");

window.historyChart = new Chart(histCtx, {
  type: "line",
  data: {
    labels: sparkLabels,
    datasets: [{
      label: "ADA/USD",
      data: sparkPrices,
      borderColor: "#4d8bff",
      backgroundColor: "rgba(77,139,255,0.1)",
      fill: true,
      tension: 0.3,
      pointRadius: 2,
      pointHoverRadius: 5,
      borderWidth: 2,
    }],
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (i) => ` $${parseFloat(i.raw).toFixed(4)}` } },
    },
    scales: {
      x: { ticks: { maxTicksLimit: 12, maxRotation: 0 } },
      y: {
        ticks: { callback: (v) => `$${v.toFixed(3)}` },
        title: { display: true, text: "USD" },
      },
    },
  },
});

/* ── 2. Cumulative Depth Chart ───────────────────────────── */
const depthCtx = document.getElementById("depthChart").getContext("2d");

window.depthChart = new Chart(depthCtx, {
  type: "line",
  data: {
    labels: [...initialBidPrices.slice().reverse(), ...initialAskPrices],
    datasets: [
      {
        label: "Cumulative Bids",
        data: [...initialCumBids.slice().reverse(), ...new Array(initialAskPrices.length).fill(null)],
        borderColor: "#3fb950",
        backgroundColor: "rgba(63,185,80,0.12)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: "Cumulative Asks",
        data: [...new Array(initialBidPrices.length).fill(null), ...initialCumAsks],
        borderColor: "#f85149",
        backgroundColor: "rgba(248,81,73,0.12)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  },
  options: {
    responsive: true,
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { labels: { usePointStyle: true } } },
    scales: {
      x: { title: { display: true, text: "Price (USD)" }, ticks: { maxTicksLimit: 10, maxRotation: 30 } },
      y: { title: { display: true, text: "Cumulative ADA" }, ticks: { callback: (v) => v.toLocaleString() } },
    },
  },
});

/* ── 3. Volume Bar Chart ─────────────────────────────────── */
const volCtx = document.getElementById("volumeChart").getContext("2d");

window.volumeChart = new Chart(volCtx, {
  type: "bar",
  data: {
    labels: [...initialBidPrices, ...initialAskPrices],
    datasets: [
      {
        label: "Bid Volume",
        data: [...initialBidQtys, ...new Array(initialAskPrices.length).fill(0)],
        backgroundColor: "rgba(63,185,80,0.7)",
        borderColor: "#3fb950",
        borderWidth: 1,
        borderRadius: 3,
      },
      {
        label: "Ask Volume",
        data: [...new Array(initialBidPrices.length).fill(0), ...initialAskQtys],
        backgroundColor: "rgba(248,81,73,0.7)",
        borderColor: "#f85149",
        borderWidth: 1,
        borderRadius: 3,
      },
    ],
  },
  options: {
    responsive: true,
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { labels: { usePointStyle: true } } },
    scales: {
      x: { title: { display: true, text: "Price (USD)" }, ticks: { maxTicksLimit: 12, maxRotation: 30 } },
      y: { title: { display: true, text: "Volume (ADA)" }, ticks: { callback: (v) => v.toLocaleString() } },
    },
  },
});

/* ── 4. Live Tick Chart ──────────────────────────────────── */
const tickCtx = document.getElementById("tickChart").getContext("2d");

window.tickChart = new Chart(tickCtx, {
  type: "line",
  data: {
    labels: [new Date().toLocaleTimeString()],
    datasets: [{
      label: "ADA/USD Live",
      data: [initialPrice],
      borderColor: "#4d8bff",
      backgroundColor: "rgba(77,139,255,0.08)",
      fill: true,
      tension: 0.3,
      pointRadius: 3,
      pointHoverRadius: 6,
      borderWidth: 2,
    }],
  },
  options: {
    responsive: true,
    animation: { duration: 400 },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (i) => ` $${parseFloat(i.raw).toFixed(4)}` } },
    },
    scales: {
      x: { title: { display: true, text: "Time" } },
      y: { ticks: { callback: (v) => `$${v.toFixed(4)}` } },
    },
  },
});

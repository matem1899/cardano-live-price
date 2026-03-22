# Cardano ADA Live Price Tracker

A Node.js web application that displays live Cardano (ADA) price data, charts, and order book analysis using the [Blockchain.com Exchange API](https://api.blockchain.com/v3/exchange).

## Features

- **Live price cards** — ADA/USD, ADA/BTC, ADA/ETH with 24h change
- **Order book depth chart** — cumulative bid/ask visualisation (Chart.js)
- **Volume bar chart** — order volume at each price level
- **Live tick feed chart** — real-time price history updated every 15 seconds
- **Order book table** — top 10 bids and asks with totals
- **Analysis panel** — spread, bid/ask imbalance, market sentiment, intraday range
- **Auto-refresh** — prices and charts update every 15 seconds without page reload

## Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Server     | Node.js + Express.js        |
| HTTP client| Axios                       |
| Templating | EJS                         |
| Charts     | Chart.js (CDN)              |
| API        | Blockchain.com Exchange API |

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/matem1899/cardano-live-price.git
cd cardano-live-price
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the server

```bash
# Standard Node.js
node index.js

# Or with nodemon for auto-restart on file changes (install once with: npm i -g nodemon)
nodemon index.js
```

### 4. Open in your browser

```
http://localhost:3000
```

## Project Structure

```
cardano-live-price/
├── index.js              # Entry point — Express app setup
├── routes/
│   └── ada.js            # Route handlers + API calls (Axios)
├── views/
│   ├── index.ejs         # Main dashboard template
│   └── error.ejs         # Error page template
├── public/
│   ├── css/style.css     # Stylesheet
│   ├── js/
│   │   ├── charts.js     # Chart.js chart initialisation
│   │   └── refresh.js    # Client-side live data refresh
│   └── img/ada-logo.svg  # Logo
├── package.json
└── README.md
```

## API Endpoints

| Method | Path             | Description                              |
|--------|------------------|------------------------------------------|
| GET    | `/`              | Main dashboard (server-rendered EJS)     |
| GET    | `/api/ticker`    | JSON — live ticker for ADA-USD/BTC/ETH   |
| GET    | `/api/orderbook` | JSON — current ADA-USD order book        |

## Notes

- No API key is required for the Blockchain.com public endpoints used here.
- This project is for educational purposes and is **not financial advice**.

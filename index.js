/**
 * Cardano (ADA) Live Price Tracker
 * Entry point — starts the Express server
 */

const express = require("express");
const path = require("path");

const adaRouter = require("./routes/ada");

const app = express();
const PORT = process.env.PORT || 3000;

// Use EJS as the templating engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Serve static files (CSS, JS, images)
app.use(express.static(path.join(__dirname, "public")));

// Mount the ADA routes
app.use("/", adaRouter);

// 404 fallback
app.use((req, res) => {
  res.status(404).render("error", {
    message: "Page not found.",
    status: 404,
  });
});

// Generic error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).render("error", {
    message: "Something went wrong on our end.",
    status: 500,
  });
});

app.listen(PORT, () => {
  console.log(`Cardano Price Tracker running at http://localhost:${PORT}`);
});

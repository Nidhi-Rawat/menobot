const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const routes = require("./routes");
const clientDate = require("./middleware/clientDate");
const { notFound, errorHandler } = require("./middleware/errors");

const app = express();

// On Vercel the real visitor address comes from its proxy. Locally there is no proxy to trust.
app.set("trust proxy", process.env.VERCEL ? 1 : false);
app.use(helmet());
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store"); // health data must not stay in browser or proxy caches
  next();
});
app.use("/api", clientDate, routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;

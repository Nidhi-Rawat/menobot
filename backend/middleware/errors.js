// An error whose message is safe to show to the user.
class AppError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const DATABASE_DOWN = new Set([
  "NO_DATABASE_URL", "ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "ETIMEDOUT", "EAI_AGAIN", "EPIPE",
  "28P01", "3D000", "53300", "57P01", "57P02", "57P03",
]);

const isDatabaseDown = (error) =>
  DATABASE_DOWN.has(error.code) ||
  String(error.code).startsWith("08") ||
  /connection terminated|timeout exceeded when trying to connect/i.test(error.message);

const notFound = (req, res) => res.status(404).json({ message: "This address does not exist." });

// Express knows this is the error handler because it takes 4 arguments.
// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ message: error.message, code: error.code });
  }

  if (error.type === "entity.parse.failed" || error.type === "entity.too.large") {
    return res.status(400).json({ message: "The request could not be read." });
  }

  // Log the kind of error only: messages can contain personal data.
  console.error(`${req.method} ${req.path} failed:`, error.code || error.name);

  if (isDatabaseDown(error)) {
    return res.status(503).json({ message: "The database is not available, so nothing was saved. Please try again soon." });
  }
  return res.status(500).json({ message: "Something went wrong on our side." });
}

module.exports = { AppError, notFound, errorHandler };

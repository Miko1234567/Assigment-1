import http from "node:http";
import { routeRequest } from "./router.js";
import { HttpError, sendError } from "./utils.js";

const PORT = Number(process.env.PORT) || 3000;

function getPathname(req) {
  try {
    return new URL(req.url, "http://localhost").pathname;
  } catch {
    return req.url;
  }
}

const server = http.createServer(async (req, res) => {
  const startedAt = performance.now();

  res.on("finish", () => {
    const duration = Math.round(performance.now() - startedAt);
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${getPathname(req)} ${res.statusCode} - ${duration}ms`);
  });

  try {
    await routeRequest(req, res);
  } catch (err) {
    if (res.headersSent) {
      res.end();
      return;
    }
    if (err instanceof HttpError) {
      sendError(res, err.status, err.message, err.details);
      return;
    }
    console.error("Unhandled server error:", err);
    sendError(res, 500, "Internal server error");
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

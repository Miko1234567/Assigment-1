import {
  createExpense,
  deleteExpense,
  getExpense,
  getInfo,
  listExpenses,
  replaceExpense,
  updateExpense,
} from "./handlers.js";
import { HttpError, sendJson } from "./utils.js";

const routes = [
  { segments: [], methods: { GET: getInfo } },
  { segments: ["api", "expenses"], methods: { GET: listExpenses, POST: createExpense } },
  {
    segments: ["api", "expenses", ":id"],
    methods: { GET: getExpense, PUT: replaceExpense, PATCH: updateExpense, DELETE: deleteExpense },
  },
];

function matchRoute(segments) {
  for (const route of routes) {
    if (route.segments.length !== segments.length) continue;

    const params = {};
    const matches = route.segments.every((expected, index) => {
      if (expected.startsWith(":")) {
        params[expected.slice(1)] = segments[index];
        return true;
      }
      return expected === segments[index];
    });
    if (matches) return { route, params };
  }
  return null;
}

export async function routeRequest(req, res) {
  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    throw new HttpError(404, "Route not found");
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const match = matchRoute(segments);
  if (!match) {
    throw new HttpError(404, "Route not found");
  }

  const handler = match.route.methods[req.method];
  if (!handler) {
    const allow = Object.keys(match.route.methods).join(", ");
    sendJson(res, 405, { error: { status: 405, message: "Method not allowed" } }, { Allow: allow });
    return;
  }

  await handler(req, res, { params: match.params, query: url.searchParams });
}

import crypto from "node:crypto";
import path from "node:path";
import { createStorage } from "./storage.js";
import { HttpError, parseBody, sendJson } from "./utils.js";
import { pickFields, validateFull, validatePartial } from "./validate.js";

const STUDENT = { name: "Reim Meirbek", group: "SE-2537", variant: 9 };
const RESOURCE = "expenses";
const BASE_PATH = `/api/${RESOURCE}`;

const storage = createStorage(path.join(import.meta.dirname, "..", "data", `${RESOURCE}.json`));

function notFound() {
  return new HttpError(404, "Expense not found");
}

function assertValid(errors) {
  if (errors.length > 0) {
    throw new HttpError(400, "Validation failed", errors);
  }
}

async function assertExists(id) {
  const records = await storage.readAll();
  if (!records.some((record) => record.id === id)) {
    throw notFound();
  }
}

export async function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      ...STUDENT,
      resource: RESOURCE,
      endpoints: [
        "GET /",
        `GET ${BASE_PATH}`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

export async function listExpenses(req, res, { query }) {
  let records = await storage.readAll();
  const category = query.get("category");
  if (category !== null) {
    const wanted = category.toLowerCase();
    records = records.filter((record) => record.category.toLowerCase() === wanted);
  }
  sendJson(res, 200, { count: records.length, data: records });
}

export async function getExpense(req, res, { params }) {
  const records = await storage.readAll();
  const record = records.find((item) => item.id === params.id);
  if (!record) throw notFound();
  sendJson(res, 200, { data: record });
}

export async function createExpense(req, res) {
  const body = await parseBody(req);
  assertValid(validateFull(body));

  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...pickFields(body),
    createdAt: now,
    updatedAt: now,
  };
  await storage.modify((records) => {
    records.push(record);
  });
  sendJson(res, 201, { data: record }, { Location: `${BASE_PATH}/${record.id}` });
}

export async function replaceExpense(req, res, { params }) {
  await assertExists(params.id);
  const body = await parseBody(req);
  assertValid(validateFull(body));

  const record = await storage.modify((records) => {
    const index = records.findIndex((item) => item.id === params.id);
    if (index === -1) throw notFound();
    records[index] = {
      id: params.id,
      ...pickFields(body),
      createdAt: records[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    return records[index];
  });
  sendJson(res, 200, { data: record });
}

export async function updateExpense(req, res, { params }) {
  await assertExists(params.id);
  const body = await parseBody(req);
  assertValid(validatePartial(body));

  const record = await storage.modify((records) => {
    const index = records.findIndex((item) => item.id === params.id);
    if (index === -1) throw notFound();
    records[index] = {
      ...records[index],
      ...pickFields(body),
      updatedAt: new Date().toISOString(),
    };
    return records[index];
  });
  sendJson(res, 200, { data: record });
}

export async function deleteExpense(req, res, { params }) {
  await storage.modify((records) => {
    const index = records.findIndex((item) => item.id === params.id);
    if (index === -1) throw notFound();
    records.splice(index, 1);
  });
  sendJson(res, 204, null);
}

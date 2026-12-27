const FIELDS = ["description", "amount", "category", "date"];

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const rules = {
  description: (value) =>
    isNonEmptyString(value) ? null : "description must be a non-empty string",
  amount: (value) =>
    typeof value === "number" && Number.isFinite(value) && value > 0
      ? null
      : "amount must be a number greater than 0",
  category: (value) =>
    isNonEmptyString(value) ? null : "category must be a non-empty string",
  date: (value) =>
    isRealDate(value) ? null : "date must be a real date in YYYY-MM-DD format",
};

// POST and PUT: every field is required.
export function validateFull(body) {
  const errors = [];
  for (const field of FIELDS) {
    if (body[field] === undefined) {
      errors.push(`${field} is required`);
    } else {
      const problem = rules[field](body[field]);
      if (problem) errors.push(problem);
    }
  }
  return errors;
}

// PATCH: only the fields that were sent are checked.
export function validatePartial(body) {
  const sent = FIELDS.filter((field) => body[field] !== undefined);
  if (sent.length === 0) {
    return [`at least one of these fields must be sent: ${FIELDS.join(", ")}`];
  }
  return sent.map((field) => rules[field](body[field])).filter(Boolean);
}

// Keeps only the fields of this variant, so id, createdAt, updatedAt and unknown fields are dropped.
export function pickFields(body) {
  const picked = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) picked[field] = body[field];
  }
  return picked;
}

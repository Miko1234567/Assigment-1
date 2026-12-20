# Assignment 1 - Expenses API (Node.js, no frameworks)

- **Full name:** Reim Meirbek
- **Group:** SE-2537
- **Last digit of student ID:** 9
- **Variant:** 9, resource **Expenses** (`/api/expenses`), filter by `category`

A small REST-style JSON API built with the built-in `http` module only. Data is stored in `data/expenses.json`.

## Install and run

Requires Node.js 22 or newer. There are no runtime dependencies.

```bash
npm install     # nothing to download, creates no node_modules
npm start       # starts the server on http://localhost:3000
npm run dev     # same, restarts on file changes (node --watch)
```

The port can be changed with the `PORT` environment variable.

## Expense fields

| Field | Rule |
|---|---|
| `description` | non-empty string, required |
| `amount` | number greater than 0, required |
| `category` | non-empty string, required |
| `date` | real date in `YYYY-MM-DD`, required |

`id`, `createdAt` and `updatedAt` are set by the server. Any other fields sent by the client are ignored and not saved.

## Endpoints

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | - |
| GET | `/api/expenses` | List, optional `?category=` filter | 200 | - |
| GET | `/api/expenses/:id` | Get one | 200 | 404 |
| POST | `/api/expenses` | Create | 201 + `Location` | 400 |
| PUT | `/api/expenses/:id` | Replace (all fields) | 200 | 400, 404 |
| PATCH | `/api/expenses/:id` | Partial update | 200 | 400, 404 |
| DELETE | `/api/expenses/:id` | Delete | 204 | 404 |

Unknown path returns 404. A known path with an unsupported method returns 405 with an `Allow` header. Unexpected errors return a generic 500.

### curl examples

```bash
curl http://localhost:3000/
curl "http://localhost:3000/api/expenses?category=food"
curl http://localhost:3000/api/expenses/<id>
curl -X POST http://localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"description":"Taxi","amount":7500,"category":"transport","date":"2026-12-20"}'
curl -X PUT http://localhost:3000/api/expenses/<id> -H "Content-Type: application/json" -d '{"description":"Taxi","amount":8000,"category":"transport","date":"2026-12-21"}'
curl -X PATCH http://localhost:3000/api/expenses/<id> -H "Content-Type: application/json" -d '{"amount":3200}'
curl -X DELETE http://localhost:3000/api/expenses/<id>
```

## Project structure

```
src/server.js     creates the server, logger, top-level error handling
src/router.js     matches method + path to a handler (404, 405)
src/handlers.js   one function per endpoint
src/storage.js    readAll() / modify() with fs/promises and a write queue
src/validate.js   validation rules for expenses
src/utils.js      sendJson(), sendError(), parseBody(), HttpError
data/expenses.json            sample data (5 records)
postman/assignment1.postman_collection.json   Postman collection v2.1
```

## Postman

Import `postman/assignment1.postman_collection.json`. It has 7 endpoint requests and 4 error cases (invalid JSON, validation error, record not found, method not allowed). Run the folder "Endpoints" in order: the POST request saves the new id for the next requests.

## AI usage statement

I used AI tools while working on this assignment: Gemini and ChatGPT to discuss the project structure and requirements, and Claude (Anthropic) to generate the code and the README, which I then ran, tested and reviewed.

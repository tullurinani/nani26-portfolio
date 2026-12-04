# Nani26 JSON API Lab

Practice sending JSON in Postman with a task API connected to SQLite. These are temporary practice tasks stored separately from the portfolio.

## Start in Postman

1. Import [Nani26_JSON_API_Lab.postman_collection.json](Nani26_JSON_API_Lab.postman_collection.json).
2. Open **Create a task**, choose **Body → raw → JSON**, and click **Send**. The collection generates a random Bearer token and saves the ID from the `201 Created` response.
3. Send **Read one task**, **Replace the task**, **Mark it complete**, and **Delete the task**. To exercise every request, run the collection in order.
4. For a manual request, copy the collection's `labToken` to Postman's **Authorization → Bearer Token**. Keep the token private. A new token opens a separate, empty set of tasks.

The collection uses `https://json-api-lab-production.up.railway.app` as its `baseUrl`.

```json
{
  "title": "Learn JSON in Postman",
  "completed": false
}
```

`title` is a string in double quotes. `completed` is a Boolean. JSON keys use double quotes, and the final property has no trailing comma. The server generates `id` and `updatedAt`.

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/tasks` | `200` with a list of your tasks |
| POST | `/create` or `/api/tasks` | `201` with the new task. `title` is required. |
| GET | `/api/tasks/{id}` | `200` with one task |
| PUT | `/api/tasks/{id}` | `200` after replacing both `title` and `completed` |
| PATCH | `/api/tasks/{id}` | `200` after updating the fields supplied |
| DELETE | `/api/tasks/{id}` | `204` with an empty response body |
| HEAD | `/api/tasks/{id}` | `200` with response headers and an empty body |
| OPTIONS | `/api/tasks/{id}` | `204` with supported methods in the `Allow` header |

Try sending `"completed": "true"` to see a `400` validation error, removing the token to see `401`, and reading a deleted task to see `404`. Each token can hold 50 tasks. Tasks expire seven days after their last update. Use fictional practice data.

## Run locally

From this directory, run `npm start` with Node.js 24. Set the collection's `baseUrl` to `http://127.0.0.1:8787`. The local database defaults to `data/lab.sqlite`. The hosted service supplies `HOST`, `PORT`, and a persistent `LAB_DB_PATH`.

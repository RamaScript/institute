# Todo App — Starter Code (HTML, CSS, JS + Express + MySQL)

This is the starter project for the **Build a Full-Stack Todo App** tutorial on Ramascript Institute.

## What's Included

```text
express-todo-mysql/
├── frontend/
│   ├── index.html   # Todo app markup (ready to use)
│   ├── style.css    # Clean dark UI styling (ready to use)
│   └── app.js       # DOM rendering wired, with 4 TODO fetch() stubs
└── README.md
```

## What You Will Build

Create a `backend/` folder next to `frontend/` with:
- **Express.js** REST API (`GET`, `POST`, `PATCH`, `DELETE`)
- **MySQL** database (`mysql2/promise` connection pool)
- Input validation, proper HTTP status codes, and global error handling
- CORS configured so `frontend/` can call `http://localhost:3000/api/todos`

## Quick Start

1. Open `frontend/index.html` with VS Code **Live Server** (or `python3 -m http.server 5500` inside `frontend/`).
2. Follow the step-by-step tutorial on Ramascript Institute to create the `backend/` folder and MySQL table.
3. Complete the 4 `TODO` functions in `frontend/app.js`.

## API Contract

| Method | Endpoint | Body | Success |
| --- | --- | --- | --- |
| `GET` | `/api/todos` | — | `200 OK` `{ "success": true, "data": [...] }` |
| `POST` | `/api/todos` | `{ "title": "Buy milk" }` | `201 Created` `{ "success": true, "data": { ... } }` |
| `PATCH` | `/api/todos/:id` | `{ "completed": true }` or `{ "title": "..." }` | `200 OK` `{ "success": true, "data": { ... } }` |
| `DELETE` | `/api/todos/:id` | — | `200 OK` `{ "success": true, "message": "Todo deleted" }` |

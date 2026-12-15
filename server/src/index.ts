import express from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json());

type Todo = { id: number; text: string; done: boolean };

const todos: Todo[] = [
  { id: 1, text: "Bootstrap the repo", done: true },
  { id: 2, text: "Wire the API to the UI", done: false },
];
let nextId = 3;

const api = express.Router();

api.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

api.get("/todos", (_req, res) => {
  res.json(todos);
});

api.post("/todos", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    res.status(400).json({ error: "text is required" });
    return;
  }
  const todo: Todo = { id: nextId++, text, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

api.patch("/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: "not found" });
    return;
  }
  if (typeof req.body?.done === "boolean") todo.done = req.body.done;
  if (typeof req.body?.text === "string") todo.text = req.body.text;
  res.json(todo);
});

api.delete("/todos/:id", (req, res) => {
  const idx = todos.findIndex((t) => t.id === Number(req.params.id));
  if (idx === -1) {
    res.status(404).json({ error: "not found" });
    return;
  }
  todos.splice(idx, 1);
  res.status(204).end();
});

app.use("/api", api);

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

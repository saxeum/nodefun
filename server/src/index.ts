import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

export const TodoSchema = z.object({
  id: z.number(),
  text: z.string(),
  done: z.boolean(),
});
export type Todo = z.infer<typeof TodoSchema>;

type Bindings = {
  // Add KV/D1/Durable Object bindings here as the app grows.
};

// NOTE: in-memory store. Each Worker isolate is ephemeral, so state is not
// shared across requests that land on different isolates. Swap for a Durable
// Object, D1 or KV before relying on it in production.
let todos: Todo[] = [
  { id: 1, text: "Bootstrap the repo", done: true },
  { id: 2, text: "Wire the API to the UI", done: false },
];
let nextId = 3;

const CreateTodo = z.object({ text: z.string().trim().min(1) });
const UpdateTodo = z.object({
  text: z.string().trim().min(1).optional(),
  done: z.boolean().optional(),
});

// Chain the routes so the accumulated schema is preserved in the inferred type,
// which is what makes the client `hc<AppType>` RPC typed.
const app = new Hono<{ Bindings: Bindings }>()
  .use("*", cors())
  .get("/api/health", (c) => c.json({ status: "ok" as const }))
  .get("/api/todos", (c) => c.json(todos))
  .post("/api/todos", zValidator("json", CreateTodo), (c) => {
    const { text } = c.req.valid("json");
    const todo: Todo = { id: nextId++, text, done: false };
    todos.push(todo);
    return c.json(todo, 201);
  })
  .patch("/api/todos/:id", zValidator("json", UpdateTodo), (c) => {
    const todo = todos.find((t) => t.id === Number(c.req.param("id")));
    if (!todo) return c.json({ error: "not found" }, 404);
    const { text, done } = c.req.valid("json");
    if (done !== undefined) todo.done = done;
    if (text !== undefined) todo.text = text;
    return c.json(todo);
  })
  .delete("/api/todos/:id", (c) => {
    const idx = todos.findIndex((t) => t.id === Number(c.req.param("id")));
    if (idx === -1) return c.json({ error: "not found" }, 404);
    todos.splice(idx, 1);
    return c.body(null, 204);
  });

export type AppType = typeof app;
export default app;

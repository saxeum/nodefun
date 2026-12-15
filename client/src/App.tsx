import { useCallback, useEffect, useState } from "react";
import { client, type Todo } from "./api.ts";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<string>("connecting…");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await client.api.todos.$get();
    if (!res.ok) {
      setError(`request failed (${res.status})`);
      return;
    }
    setTodos(await res.json());
    setError(null);
  }, []);

  useEffect(() => {
    client.api.health
      .$get()
      .then((r) => r.json())
      .then((h) => setStatus(`API ${h.status}`))
      .catch((e: Error) => setStatus(`API down: ${e.message}`));
    void refresh();
  }, [refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    const res = await client.api.todos.$post({ json: { text: value } });
    if (!res.ok) {
      setError(`request failed (${res.status})`);
      return;
    }
    const created = await res.json();
    setTodos((prev) => [...prev, created]);
    setText("");
  }

  async function toggle(todo: Todo) {
    const res = await client.api.todos[":id"].$patch({
      param: { id: String(todo.id) },
      json: { done: !todo.done },
    });
    if (!res.ok) {
      setError(`request failed (${res.status})`);
      return;
    }
    const updated = await res.json();
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function remove(id: number) {
    const res = await client.api.todos[":id"].$delete({ param: { id: String(id) } });
    if (!res.ok) {
      setError(`request failed (${res.status})`);
      return;
    }
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <main className="app">
      <h1>nodefun</h1>
      <p className="status">{status}</p>

      <form onSubmit={add} className="add">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New todo"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="todos">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.done ? "done" : ""}>
            <label>
              <input type="checkbox" checked={todo.done} onChange={() => void toggle(todo)} />
              <span>{todo.text}</span>
            </label>
            <button className="remove" onClick={() => void remove(todo.id)} aria-label="Delete">
              ×
            </button>
          </li>
        ))}
        {todos.length === 0 && <li className="empty">Nothing yet.</li>}
      </ul>
    </main>
  );
}

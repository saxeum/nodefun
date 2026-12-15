import { useCallback, useEffect, useState } from "react";
import { api, type Todo } from "./api.ts";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<string>("connecting…");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setTodos(await api.listTodos());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    api
      .health()
      .then((h) => setStatus(`API ${h.status}`))
      .catch((e: Error) => setStatus(`API down: ${e.message}`));
    void refresh();
  }, [refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    try {
      const todo = await api.addTodo(value);
      setTodos((prev) => [...prev, todo]);
      setText("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function toggle(todo: Todo) {
    const updated = await api.toggleTodo(todo.id, !todo.done);
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function remove(id: number) {
    await api.deleteTodo(id);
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

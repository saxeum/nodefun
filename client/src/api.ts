import { hc } from "hono/client";
import type { AppType } from "server";

// In dev Vite proxies "/api" to `wrangler dev`. In production point the build
// at the deployed Worker with VITE_API_URL (or a same-origin route).
const baseUrl = import.meta.env.VITE_API_URL ?? "";

export const client = hc<AppType>(baseUrl);

export type Todo = { id: number; text: string; done: boolean };

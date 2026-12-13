import { Router } from "express";
import { requireKey } from "../middleware/requireKey.js";

const router = Router();

let todos = [{ id: 1, title: "Learn Express", done: false }];
let nextId = 2;

function validateTitle(title) {
  if (typeof title !== "string") return "title is required";
  if (title.trim().length < 3) return "title must be at least 3 characters";
  return null;
}

// List all (with optional ?done=true / ?done=false)
router.get("/", (req, res) => {
  const { done } = req.query;
  if (done === "true") {
    return res.json(todos.filter((t) => t.done === true));
  }
  if (done === "false") {
    return res.json(todos.filter((t) => t.done === false));
  }
  res.json(todos);
});

// Get one
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: "Todo not found" });
  }
  res.json(todo);
});

// Create
router.post("/", (req, res) => {
  const title = req.body?.title;
  const problem = validateTitle(title);
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  const todo = { id: nextId++, title: title.trim(), done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

// Update
router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const { title, done } = req.body ?? {};

  // 1. validate everything first
  if (title !== undefined) {
    const problem = validateTitle(title);
    if (problem) {
      return res.status(400).json({ error: problem });
    }
  }
  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({ error: "done must be true or false" });
  }

  // 2. only now change the todo
  if (title !== undefined) todo.title = title.trim();
  if (done !== undefined) todo.done = done;

  res.json(todo);
});

// Delete (needs the API key)
router.delete("/:id", requireKey, (req, res) => {
  const id = Number(req.params.id);
  const exists = todos.some((t) => t.id === id);
  if (!exists) {
    return res.status(404).json({ error: "Todo not found" });
  }
  todos = todos.filter((t) => t.id !== id);
  res.sendStatus(204);
});

export default router;

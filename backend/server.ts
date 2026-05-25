import express from "express";
import Database from "better-sqlite3";
import cors from "cors";

const app = express();
const db = new Database("todos.db");

app.use(cors());
app.use(express.json());

db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT DEFAULT 'not done'
  )
  `);

app.post("/todos", (req, res) => {
  const { text, category } = req.body;

  if (!text || !category) {
    return res.status(400).json({ error: "Text and category are required" });
  }

  const countStmt = db.prepare(
    "SELECT COUNT(*) as count FROM todos WHERE category = ?",
  );
  const result = countStmt.get(category) as { count: number };

  if (result.count >= 5) {
    return res
      .status(400)
      .json({ error: "Maximum of 5 tasks allowed per category." });
  }

  const insertStmt = db.prepare(
    "INSERT INTO todos (text, category) VALUES (?, ?)",
  );
  const info = insertStmt.run(text, category);

  res
    .status(201)
    .json({ id: info.lastInsertRowid, text, category, status: "not done" });
});

app.get("/todos", (req, res) => {
  const { category } = req.query;

  try {
    if (category && category !== "All") {
      const stmt = db.prepare(
        "SELECT * FROM todos WHERE category = ? AND status = 'not done' ORDER BY id DESC",
      );
      const todos = stmt.all(category);
      res.json(todos);
    } else {
      const stmt = db.prepare(
        "SELECT * FROM todos WHERE status = 'not done' ORDER BY id DESC",
      );
      const todos = stmt.all();
      res.json(todos);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

app.patch("/todos/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || (status !== "done" && status !== "not done")) {
    return res.status(400).json({ error: "Valid status is required" });
  }

  try {
    const stmt = db.prepare("UPDATE todos SET status = ? WHERE id = ?");
    const result = stmt.run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

app.delete("/todos/:id", (req, res) => {
  const { id } = req.params;

  try {
    const stmt = db.prepare("DELETE FROM todos WHERE id = ?");
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

app.get("/categories", (req, res) => {
  const predefinedCategories = [
    "House",
    "Exterior",
    "Interior",
    "Office",
    "Other",
  ];
  res.json(predefinedCategories);
});

app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Unhandled Server Error: ", err.stack);
    res.status(500).json({
      error: "Internal server error occurred",
    });
  },
);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});

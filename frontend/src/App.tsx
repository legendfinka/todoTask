import { useEffect, useState } from "react";
import type { Todo } from "./types";
import * as api from "./api";
import toast, { Toaster } from "react-hot-toast";
import TodoList from "./components/TodoList";
import TodoForm from "./components/TodoForm";

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTodos() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getTodos(selectedCategory);
        setTodos(data);
      } catch {
        setError("Failed to load tasks. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    loadTodos();
    api
      .getCategories()
      .then((cats) => setCategories(["All", ...cats]))
      .catch(console.error);
  }, [selectedCategory]);

  const handleAddTodo = (newTodo: Todo) => {
    if (selectedCategory === "All" || selectedCategory === newTodo.category) {
      setTodos((prev) => [newTodo, ...prev]);
    }
  };

  const handleActionWithUndo = (todo: Todo, action: "complete" | "delete") => {
    const isComplete = action === "complete";
    const toastId = `undo-${action}-${todo.id}`;

    if (isComplete) {
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? { ...t, status: "done" } : t)),
      );
    } else {
      setTodos((prev) => prev.filter((t) => t.id !== todo.id));
    }

    const timerId = setTimeout(async () => {
      toast.dismiss(toastId);
      try {
        if (isComplete) {
          await api.updateTodoStatus(todo.id, "done");
          setTodos((prev) => prev.filter((t) => t.id !== todo.id));
        } else {
          await api.deleteTodo(todo.id);
        }
      } catch {
        toast.error("Action failed. Refresh the page.");
        setSelectedCategory("All");
      }
    }, 5000);

    toast(
      (t) => (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span>Task {isComplete ? "completed" : "deleted"}</span>
          <button
            onClick={() => {
              clearTimeout(timerId);
              toast.dismiss(t.id);
              if (isComplete) {
                setTodos((prev) =>
                  prev.map((item) =>
                    item.id ? { ...item, status: "not done" } : item,
                  ),
                );
              } else {
                setTodos((prev) => [todo, ...prev]);
              }
            }}
            style={{
              padding: "4px 8px",
              background: "#676767",
              color: "white",
              borderRadius: "4px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Undo
          </button>
        </div>
      ),
      { id: toastId, duration: 5000 },
    );
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        fontFamily: "sans-serif",
      }}
    >
      <Toaster position="bottom-center" />

      <h1>Todo Task Manager</h1>

      <TodoForm onAdd={handleAddTodo} />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2>Your Tasks</h2>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{ padding: "8px" }}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: "15px" }}>{error}</div>
      )}

      <TodoList
        todos={todos}
        isLoading={isLoading}
        onComplete={(todo) => handleActionWithUndo(todo, "complete")}
        onDelete={(todo) => handleActionWithUndo(todo, "delete")}
      />
    </div>
  );
}

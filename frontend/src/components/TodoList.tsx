import type { Todo } from "../types";

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  onComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

export default function TodoList({
  todos,
  isLoading,
  onComplete,
  onDelete,
}: TodoListProps) {
  if (isLoading) {
    return <div>Loading tasks...</div>;
  }

  if (todos.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "20px", color: "#555" }}>
        <h3>No tasks found</h3>
      </div>
    );
  }

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {todos.map((todo) => (
        <li
          key={todo.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px",
            borderBottom: "1px solid #eee",
            opacity: todo.status === "done" ? 0.5 : 1,
            textDecoration: todo.status === "done" ? "line-through" : "none",
          }}
        >
          <div>
            <input
              type="checkbox"
              checked={todo.status === "done"}
              onChange={() => onComplete(todo)}
              disabled={todo.status === "done"}
              style={{ marginRight: "10px" }}
            />
            <strong>[{todo.category}]</strong> {todo.text}
          </div>
          <button onClick={() => onDelete(todo)} style={{ color: "red" }}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

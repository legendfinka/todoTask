import { useEffect, useState } from "react";
import type { Todo, TodoFormInputs } from "../types";
import { useForm } from "react-hook-form";
import * as api from "../api";

interface TodoFormProps {
  onAdd: (todo: Todo) => void;
}

export default function TodoForm({ onAdd }: TodoFormProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<TodoFormInputs>();

  useEffect(() => {
    api
      .getCategories()
      .then((fetchedCategories) => {
        setCategories(fetchedCategories);

        if (fetchedCategories.length > 0) {
          reset({
            text: "",
            category: fetchedCategories[0],
          });
        }
      })
      .catch(console.error);
  }, [reset]);

  const onSubmit = async (data: TodoFormInputs) => {
    try {
      const newTodo = await api.createTodo(data);
      onAdd(newTodo);
      reset();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      if (err.response?.status === 400) {
        setError("category", {
          type: "server",
          message: err.response.data.error,
        });
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      style={{
        marginBottom: "20px",
        padding: "15px",
        border: "1px solid #ccc",
        borderRadius: "8px",
      }}
    >
      <h3>Create New Task</h3>

      <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
        <input
          placeholder="Task description..."
          {...register("text", {
            required: "Task text is required",
          })}
          style={{ flex: 1, padding: "8px" }}
          maxLength={30}
        />

        <select
          {...register("category", { required: "Category is required" })}
          style={{ padding: "8px" }}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button type="submit" style={{ padding: "8px 16px" }}>
          {isSubmitting ? "Adding..." : "Add Task"}
        </button>
      </div>

      {errors.text && (
        <p style={{ color: "red", margin: "0" }}>{errors.text.message}</p>
      )}
      {errors.category && (
        <p style={{ color: "red", margin: "0" }}>{errors.category.message}</p>
      )}
    </form>
  );
}

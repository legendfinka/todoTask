import axios from "axios";
import type { Todo, TodoFormInputs } from "./types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

export const getTodos = async (category?: string) => {
  const params = category && category !== "All" ? { category } : {};
  const response = await api.get<Todo[]>("/todos", { params });
  return response.data;
};

export const createTodo = async (data: TodoFormInputs) => {
  const response = await api.post<Todo>("/todos", data);
  return response.data;
};

export const updateTodoStatus = async (
  id: number,
  status: "done" | "not done",
) => {
  const response = await api.patch(`/todos/${id}`, { status });
  return response.data;
};

export const deleteTodo = async (id: number) => {
  const response = await api.delete(`/todos/${id}`);
  return response.data;
};

export const getCategories = async () => {
  console.log("a");
  const response = await api.get<string[]>("/categories");
  return response.data;
};

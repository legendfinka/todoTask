export interface Todo {
  id: number;
  text: string;
  category: string;
  status: "done" | "not done";
}

export interface TodoFormInputs {
  text: string;
  category: string;
}

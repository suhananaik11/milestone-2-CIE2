export type Category = "Electricity" | "Plumbing" | "Internet" | "Cleaning" | "Furniture" | "Other";
export type Priority = "Low" | "Medium" | "High";
export type Status = "Pending" | "In Progress" | "Resolved";

export type Complaint = {
  id: string;
  title: string;
  description: string;
  location: string;
  category: Category;
  priority: Priority;
  status: Status;
  suggestion: string;
  createdAt: string;
};
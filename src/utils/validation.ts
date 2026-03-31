import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(4, "Password must be at least 4 characters")
    .required("Password is required"),
});

export const employeeSchema = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  department: Yup.string().required("Department is required"),
  position: Yup.string().required("Position is required"),
  status: Yup.string().oneOf(["Active", "Inactive", "On Leave"]).required("Status is required"),
  joinDate: Yup.string().required("Join date is required"),
  salary: Yup.number().positive("Salary must be positive").required("Salary is required"),
});

export const taskSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  assignee: Yup.string().required("Assignee is required"),
  status: Yup.string()
    .oneOf(["To Do", "In Progress", "Completed", "Cancelled"])
    .required("Status is required"),
  priority: Yup.string()
    .oneOf(["Low", "Medium", "High", "Critical"])
    .required("Priority is required"),
  dueDate: Yup.string().required("Due date is required"),
  description: Yup.string().required("Description is required"),
});

export const leaveSchema = Yup.object({
  employeeName: Yup.string().required("Employee name is required"),
  leaveType: Yup.string()
    .oneOf(["Annual", "Sick", "Personal", "Maternity", "Unpaid"])
    .required("Leave type is required"),
  startDate: Yup.string().required("Start date is required"),
  endDate: Yup.string().required("End date is required"),
  status: Yup.string()
    .oneOf(["Pending", "Approved", "Rejected"])
    .required("Status is required"),
  reason: Yup.string().required("Reason is required"),
});

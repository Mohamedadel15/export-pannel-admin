import type { User } from "@/types";

const VALID_EMAIL = "test@test.com";
const VALID_PASSWORD = "test@123";

const MOCK_USER: User = {
  email: VALID_EMAIL,
  name: "Admin User",
  role: "Administrator",
};

interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
}

export function login(email: string, password: string): LoginResult {
  if (email === VALID_EMAIL && password === VALID_PASSWORD) {
    return { success: true, user: MOCK_USER };
  }
  return { success: false, error: "Invalid email or password. Please try again." };
}

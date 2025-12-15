import { DEFAULT_USERS } from "../utils/constants";

const STORAGE_KEY = "users";
const CURRENT_USER_KEY = "currentUser";

const initializeUsers = () => {
  const existingUsers = localStorage.getItem(STORAGE_KEY);
  if (!existingUsers) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  return JSON.parse(existingUsers);
};

export const getUsers = () => {
  return initializeUsers();
};

export const getUserByEmail = (email) => {
  const users = getUsers();
  return users.find((u) => u.email === email) || null;
};

export const getUserByStudentId = (studentId) => {
  const users = getUsers();
  return users.find((u) => u.studentId === studentId) || null;
};

export const createUser = (userData) => {
  const users = getUsers();
  const newUser = {
    userId: `USER_${Date.now()}`,
    ...userData,
  };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  return newUser;
};

export const login = (email, password) => {
  const user = getUserByEmail(email);
  if (!user || user.password !== password) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }
  const { password: _, ...userWithoutPassword } = user;
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));
  return userWithoutPassword;
};

export const logout = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem(CURRENT_USER_KEY);
  if (!userStr) return null;
  return JSON.parse(userStr);
};

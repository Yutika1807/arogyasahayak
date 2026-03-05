import { User } from '@/types';
import CryptoJS from 'crypto-js';

const USERS_KEY = 'med_flow_users';
const SESSION_KEY = 'med_flow_session';

export const hashPassword = (password: string): string => {
  return CryptoJS.SHA256(password).toString();
};

export const saveUser = (user: Omit<User, 'id' | 'createdAt'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: crypto.randomUUID(),
    password: hashPassword(user.password),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return newUser;
};

export const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const getUserByEmail = (email: string): User | null => {
  const users = getUsers();
  return users.find(u => u.email === email) || null;
};

export const validateLogin = (email: string, password: string): User | null => {
  const user = getUserByEmail(email);
  if (user && user.password === hashPassword(password)) {
    return user;
  }
  return null;
};

export const saveSession = (user: User): void => {
  const sessionData = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    timestamp: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
};

export const getSession = () => {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
};

export const clearSession = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const isAuthenticated = (): boolean => {
  return !!getSession();
};

export const getCurrentUser = (): User | null => {
  const session = getSession();
  if (!session) return null;
  
  const users = getUsers();
  return users.find(u => u.id === session.userId) || null;
};

export const updateUser = (userId: string, updates: Partial<User>): User | null => {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) return null;
  
  users[userIndex] = { ...users[userIndex], ...updates };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users[userIndex];
};
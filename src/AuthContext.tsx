import { createContext, useContext, useState, type ReactNode } from "react";

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  index: string;
  year: number;
  photo: string | null; 
}

// PRIVREMENO
const TEST_EMAIL = "student@vtsns.edu.rs";
const TEST_PASSWORD = "student123";
const DEFAULT_PROFILE: User = {
  email: TEST_EMAIL,
  firstName: "Test",
  lastName: "Student",
  index: "",
  year: 1,
  photo: null,
};

const PROFILE_KEY = "knjigolov_profile";
const PASSWORD_KEY = "knjigolov_password";
const SESSION_KEY = "knjigolov_session";

function getProfile(): User {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

const getPassword = () => localStorage.getItem(PASSWORD_KEY) ?? TEST_PASSWORD;

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  updateUser: (changes: Partial<Omit<User, "email">>) => void;
  changePassword: (current: string, next: string) => boolean;
  deleteAccount: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    localStorage.getItem(SESSION_KEY) ? getProfile() : null
  );

  const login = (email: string, password: string) => {
    if (email.trim().toLowerCase() === TEST_EMAIL && password === getPassword()) {
      localStorage.setItem(SESSION_KEY, "true");
      setUser(getProfile());
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  const updateUser = (changes: Partial<Omit<User, "email">>) => {
    if (!user) return;
    const next: User = { ...user, ...changes, email: user.email };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    setUser(next);
  };

  const changePassword = (current: string, next: string) => {
    if (current !== getPassword()) return false;
    localStorage.setItem(PASSWORD_KEY, next);
    return true;
  };

  const deleteAccount = () => {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(PASSWORD_KEY);
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUser, changePassword, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth mora biti unutar AuthProvider-a");
  return ctx;
}
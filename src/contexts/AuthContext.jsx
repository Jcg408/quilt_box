import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  fetchCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  signup as signupRequest,
} from "../api/authApi.js";

const AuthContext = createContext(null);
let inFlightCurrentUserRequest = null;

const fetchCurrentUserOnce = async () => {
  if (inFlightCurrentUserRequest) {
    return inFlightCurrentUserRequest;
  }

  inFlightCurrentUserRequest = fetchCurrentUser();

  try {
    return await inFlightCurrentUserRequest;
  } finally {
    inFlightCurrentUserRequest = null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCurrentUser = async () => {
      try {
        const currentUser = await fetchCurrentUserOnce();
        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const loggedInUser = await loginRequest(email, password, rememberMe);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const signup = async (newUser) => {
    const signedUpUser = await signupRequest(newUser);
    setUser(signedUpUser);
    return signedUpUser;
  };

  const logout = async () => {
    await logoutRequest();
    setUser(null);
  };

  const refreshCurrentUser = async () => {
    const currentUser = await fetchCurrentUserOnce();
    setUser(currentUser);
    return currentUser;
  };

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, refreshCurrentUser }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

import React, { createContext, useState, useEffect, useContext } from "react";
import { fetchWithAuth } from "../api/getWithToken"; // Attaches JWT to api request
import toast from "react-hot-toast";

export const UserContext = createContext();
export const useUser = () => useContext(UserContext);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    // Remove stored JWT tokens to logout
    localStorage.removeItem("jwt");
    sessionStorage.removeItem("jwt");
    // Update global user state
    setUser(null);
  }

  // Fetch current user when app starts
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("jwt") || sessionStorage.getItem("jwt");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const baseUrl = process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
          const url = `${baseUrl}/auth/me`;

        const res = await fetchWithAuth(url);
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </UserContext.Provider>
  );
}
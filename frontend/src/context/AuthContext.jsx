import { createContext, useContext, useState, useEffect } from "react";
import { users } from "../data/mock-user";
import { saveData, loadData, deleteData } from "../lib/storage";

const TOKEN = "auth_token";

export const AuthContext = createContext(null);

export function AuthProvider(props) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const token = await loadData(TOKEN);
        const user = users.find((u) => u.id === token);
        if (user) {
          setUser(user);
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  async function login(userId) {
    await saveData(TOKEN, userId);
    const user = users.find((u) => u.id === userId);
    setUser(user);
  }

  async function logout() {
    await deleteData(TOKEN);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {props.children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

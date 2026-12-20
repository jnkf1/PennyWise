import { createContext, useCallback, useContext, useState, useEffect } from "react";
import { router } from "expo-router";
import { apiRequest } from "../lib/api";
import { saveData, loadData, deleteData } from "../lib/storage";

// Where the login session (token and user) is kept on the device,
// so the user stays logged in after closing the app.
const SESSION = "auth_session";

export const AuthContext = createContext(null);

export function AuthProvider(props) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // When the app opens, bring back the saved session if there is one
  useEffect(() => {
    async function checkAuth() {
      try {
        const session = await loadData(SESSION);
        if (session && session.token && session.user) {
          setToken(session.token);
          setUser(session.user);
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  // Asks the backend to check the email and password.
  // The backend answers with a token and the user. Throws if the login fails.
  async function login(email, password) {
    const result = await apiRequest("/auth", {
      method: "POST",
      body: { email: email, password: password },
    });

    await saveData(SESSION, { token: result.token, user: result.user });
    setToken(result.token);
    setUser(result.user);
  }

  // Creates the account, then logs straight in with it.
  async function register(name, email, password) {
    await apiRequest("/users", {
      method: "POST",
      body: { name: name, email: email, password: password },
    });

    await login(email, password);
  }

  const logout = useCallback(async () => {
    await deleteData(SESSION);
    setToken(null);
    setUser(null);
  }, []);

  // For the protected routes (transactions, wallets, goals).
  // Sends the request with the login token in the Authorization header.
  // A 401 answer means the token has expired or is no longer valid,
  // so the user is logged out and sent back to the welcome screen.
  const authRequest = useCallback(
    async (path, options = {}) => {
      try {
        return await apiRequest(path, { ...options, token: token });
      } catch (error) {
        if (error.status === 401) {
          await logout();
          if (router.canDismiss()) {
            router.dismissAll();
          }
          router.replace("/");
        }
        throw error;
      }
    },
    [token, logout]
  );

  // Deletes the logged-in user's account from the database, with all its
  // wallets, goals and transactions, then clears the login on this device.
  async function deleteAccount() {
    await authRequest("/users/me", { method: "DELETE" });
    await logout();
  }

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, register, logout, deleteAccount, authRequest }}
    >
      {props.children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

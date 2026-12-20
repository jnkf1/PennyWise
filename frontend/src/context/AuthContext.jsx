import { createContext, useCallback, useContext, useRef, useState, useEffect } from "react";
import { router } from "expo-router";
import { apiRequest } from "../lib/api";
import { showAlert } from "../lib/alert";
import { saveData, loadData, deleteData } from "../lib/storage";

// Where the login session (token and user) is kept on the device,
// so the user stays logged in after closing the app.
const SESSION = "auth_session";

export const AuthContext = createContext(null);

export function AuthProvider(props) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  // Several requests can fail with 401 at the same moment (transactions, wallets
  // and goals all load together). This remembers that the "session expired"
  // message was already shown, so the user sees it once and not three times.
  const expiryShown = useRef(false);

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
    expiryShown.current = false;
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
          if (expiryShown.current === false) {
            expiryShown.current = true;
            if (router.canDismiss()) {
              router.dismissAll();
            }
            router.replace("/");
            // Tell the user why they are back on the welcome screen
            showAlert("Session expired", "Your login has expired. Please log in again.");
          }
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

import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useTransactions } from "./TransactionsContext";

const GoalsContext = createContext(null);

// Turns a goal from the backend into the shape the screens use:
// the id as text, because route params are text.
function fromApi(record) {
  return {
    ...record,
    id: String(record.id),
  };
}

// Picks the fields the backend accepts when creating or updating
function toApi(values) {
  return {
    title: values.title,
    target: values.target,
  };
}

export function GoalsProvider(props) {
  const { token, authRequest } = useAuth();
  const { setTransactions } = useTransactions();

  const [goals, setGoals] = useState([]);
  // A message when the list could not be loaded, otherwise ""
  const [error, setError] = useState("");
  // The login token the list above was loaded with. While it is different
  // from the current token, the list belongs to nobody or to a previous user.
  const [loadedToken, setLoadedToken] = useState(null);
  // Adding 1 to this number makes the effect below run again ("Try again")
  const [reloadCount, setReloadCount] = useState(0);

  // Gets the logged-in user's goals from the backend.
  // Runs whenever a user logs in, and again when a reload is asked for.
  useEffect(() => {
    if (!token) {
      return;
    }

    async function load() {
      let list = [];
      let message = "";
      try {
        const records = await authRequest("/goals");
        list = records.map(fromApi);
      } catch (error) {
        message = error.message;
      }
      setGoals(list);
      setError(message);
      setLoadedToken(token);
    }

    load();
  }, [token, authRequest, reloadCount]);

  // Used by a "Try again" button after a failed load
  function loadGoals() {
    setLoadedToken(null);
    setReloadCount((count) => count + 1);
  }

  // Only show the list if it was loaded for the user who is logged in now
  const isCurrent = token !== null && loadedToken === token;
  const isLoading = token !== null && loadedToken !== token;

  // The three functions below change the database first and the list second,
  // so the screen only shows what was really saved.
  // Each one throws an Error if the backend refuses, for the screen to show.

  async function addGoal(goal) {
    const created = await authRequest("/goals", {
      method: "POST",
      body: toApi(goal),
    });
    setGoals((current) => [...current, fromApi(created)]);
  }

  async function updateGoal(id, changes) {
    const updated = await authRequest("/goals/" + id, {
      method: "PATCH",
      body: toApi(changes),
    });
    setGoals((current) =>
      current.map((g) => {
        return g.id === id ? fromApi(updated) : g;
      })
    );
  }

  async function deleteGoal(id) {
    await authRequest("/goals/" + id, { method: "DELETE" });
    setGoals((current) =>
      current.filter((g) => {
        return g.id !== id;
      })
    );
    // The database keeps the goal's transactions and clears their goal link.
    // Do the same to the list on screen, so both stay the same.
    setTransactions((current) =>
      current.map((t) => {
        return t.goalId === id ? { ...t, goalId: undefined } : t;
      })
    );
  }

  return (
    <GoalsContext.Provider
      value={{
        goals: isCurrent ? goals : [],
        setGoals,
        addGoal,
        updateGoal,
        deleteGoal,
        loadGoals,
        isLoading,
        error: isCurrent ? error : "",
      }}
    >
      {props.children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  return useContext(GoalsContext);
}

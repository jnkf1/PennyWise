import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const TransactionsContext = createContext(null);

// Turns a transaction from the backend into the shape the screens use:
// ids as text (route params are text), the date as YYYY-MM-DD,
// and empty values instead of null.
function fromApi(record) {
  return {
    ...record,
    id: String(record.id),
    walletId: record.walletId === null ? undefined : String(record.walletId),
    goalId: record.goalId === null ? undefined : String(record.goalId),
    notes: record.notes === null ? "" : record.notes,
    date: record.date.slice(0, 10),
  };
}

// Picks the fields the backend accepts when creating or updating.
// The backend wants the wallet and goal ids as numbers, or null for "none".
function toApi(values) {
  return {
    type: values.type,
    title: values.title,
    amount: values.amount,
    currency: values.currency,
    notes: values.notes,
    walletId: values.walletId === undefined ? null : Number(values.walletId),
    goalId: values.goalId === undefined ? null : Number(values.goalId),
  };
}

export function TransactionsProvider(props) {
  const { token, authRequest } = useAuth();

  const [transactions, setTransactions] = useState([]);
  // A message when the list could not be loaded, otherwise ""
  const [error, setError] = useState("");
  // The login token the list above was loaded with. While it is different
  // from the current token, the list belongs to nobody or to a previous user.
  const [loadedToken, setLoadedToken] = useState(null);

  // Adding 1 to this number makes the effect below run again ("Try again")
  const [reloadCount, setReloadCount] = useState(0);

  // Gets the logged-in user's transactions from the backend.
  // Runs whenever a user logs in, and again when a reload is asked for.
  useEffect(() => {
    if (!token) {
      return;
    }

    async function load() {
      let list = [];
      let message = "";
      try {
        const records = await authRequest("/transactions");
        list = records.map(fromApi);
      } catch (error) {
        message = error.message;
      }
      setTransactions(list);
      setError(message);
      setLoadedToken(token);
    }

    load();
  }, [token, authRequest, reloadCount]);

  // Used by a "Try again" button after a failed load
  function loadTransactions() {
    setLoadedToken(null);
    setReloadCount((count) => count + 1);
  }

  // Only show the list if it was loaded for the user who is logged in now.
  // After a logout or a switch of account this is false, so the screens get
  // an empty list and never show someone else's transactions.
  const isCurrent = token !== null && loadedToken === token;
  const isLoading = token !== null && loadedToken !== token;

  // The three functions below change the database first and the list second,
  // so the screen only shows what was really saved.
  // Each one throws an Error if the backend refuses, for the screen to show.

  async function addTransaction(transaction) {
    const created = await authRequest("/transactions", {
      method: "POST",
      body: toApi(transaction),
    });
    setTransactions((current) => [fromApi(created), ...current]);
  }

  async function updateTransaction(id, changes) {
    const updated = await authRequest("/transactions/" + id, {
      method: "PATCH",
      body: toApi(changes),
    });
    setTransactions((current) =>
      current.map((t) => {
        return t.id === id ? fromApi(updated) : t;
      })
    );
  }

  async function deleteTransaction(id) {
    await authRequest("/transactions/" + id, { method: "DELETE" });
    setTransactions((current) =>
      current.filter((t) => {
        return t.id !== id;
      })
    );
  }

  // Deletes every transaction of the logged-in user (used by Settings)
  async function deleteAllTransactions() {
    await authRequest("/transactions", { method: "DELETE" });
    setTransactions([]);
  }

  return (
    <TransactionsContext.Provider
      value={{
        transactions: isCurrent ? transactions : [],
        setTransactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        deleteAllTransactions,
        loadTransactions,
        isLoading,
        error: isCurrent ? error : "",
      }}
    >
      {props.children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  return useContext(TransactionsContext);
}

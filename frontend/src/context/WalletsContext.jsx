import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { useTransactions } from "./TransactionsContext";

const WalletsContext = createContext(null);

// Turns a wallet from the backend into the shape the screens use:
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
    type: values.type,
    currency: values.currency,
  };
}

export function WalletsProvider(props) {
  const { token, authRequest } = useAuth();
  const { setTransactions } = useTransactions();

  const [wallets, setWallets] = useState([]);
  // A message when the list could not be loaded, otherwise ""
  const [error, setError] = useState("");
  // The login token the list above was loaded with. While it is different
  // from the current token, the list belongs to nobody or to a previous user.
  const [loadedToken, setLoadedToken] = useState(null);
  // Adding 1 to this number makes the effect below run again ("Try again")
  const [reloadCount, setReloadCount] = useState(0);

  // Gets the logged-in user's wallets from the backend.
  // Runs whenever a user logs in, and again when a reload is asked for.
  useEffect(() => {
    if (!token) {
      return;
    }

    async function load() {
      let list = [];
      let message = "";
      try {
        const records = await authRequest("/wallets");
        list = records.map(fromApi);
      } catch (error) {
        message = error.message;
      }
      setWallets(list);
      setError(message);
      setLoadedToken(token);
    }

    load();
  }, [token, authRequest, reloadCount]);

  // Used by a "Try again" button after a failed load
  function loadWallets() {
    setLoadedToken(null);
    setReloadCount((count) => count + 1);
  }

  // Only show the list if it was loaded for the user who is logged in now
  const isCurrent = token !== null && loadedToken === token;
  const isLoading = token !== null && loadedToken !== token;

  // The three functions below change the database first and the list second,
  // so the screen only shows what was really saved.
  // Each one throws an Error if the backend refuses, for the screen to show.

  async function addWallet(wallet) {
    const created = await authRequest("/wallets", {
      method: "POST",
      body: toApi(wallet),
    });
    setWallets((current) => [...current, fromApi(created)]);
  }

  async function updateWallet(id, changes) {
    const updated = await authRequest("/wallets/" + id, {
      method: "PATCH",
      body: toApi(changes),
    });
    setWallets((current) =>
      current.map((w) => {
        return w.id === id ? fromApi(updated) : w;
      })
    );
  }

  async function deleteWallet(id) {
    await authRequest("/wallets/" + id, { method: "DELETE" });
    setWallets((current) =>
      current.filter((w) => {
        return w.id !== id;
      })
    );
    // The database keeps the wallet's transactions and clears their wallet link.
    // Do the same to the list on screen, so both stay the same.
    setTransactions((current) =>
      current.map((t) => {
        return t.walletId === id ? { ...t, walletId: undefined } : t;
      })
    );
  }

  return (
    <WalletsContext.Provider
      value={{
        wallets: isCurrent ? wallets : [],
        setWallets,
        addWallet,
        updateWallet,
        deleteWallet,
        loadWallets,
        isLoading,
        error: isCurrent ? error : "",
      }}
    >
      {props.children}
    </WalletsContext.Provider>
  );
}

export function useWallets() {
  return useContext(WalletsContext);
}

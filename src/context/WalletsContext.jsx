import { createContext, useContext, useState, useEffect } from "react";
import { mockWallets } from "../data/mock-wallets";
import { loadData, saveData } from "../lib/storage";

const WALLETS_KEY = "wallets";
const WalletsContext = createContext(null);

// Shares the wallets (cash, cards, bank accounts) with every screen,
// the same way TransactionsContext shares the transactions.
export function WalletsProvider(props) {
  const [wallets, setWallets] = useState(mockWallets);
  const [isLoading, setIsLoading] = useState(true);

  // Load the saved wallets once, when the app starts
  useEffect(() => {
    async function loadWallets() {
      try {
        const savedWallets = await loadData(WALLETS_KEY);
        if (savedWallets !== null) {
          setWallets(savedWallets);
        }
      } catch (error) {
        console.error("Error loading wallets:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadWallets();
  }, []);

  // Save the wallets every time they change, but not before loading has finished
  useEffect(() => {
    if (isLoading) {
      return;
    }
    saveData(WALLETS_KEY, wallets).catch((error) => {
      console.error("Error saving wallets:", error);
    });
  }, [wallets, isLoading]);

  function addWallet(wallet) {
    const ids = wallets.map((w) => {
      return parseInt(w.id);
    });
    let newId = 0;
    if (ids.length > 0) {
      newId = Math.max(...ids);
    }
    newId += 1;

    const newWallet = {
      id: newId.toString(),
      title: wallet.title,
      type: wallet.type,
      currency: wallet.currency,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setWallets([...wallets, newWallet]);
  }

  function updateWallet(id, changes) {
    const updatedList = wallets.map((w) => {
      if (w.id !== id) {
        return w;
      }
      return {
        ...w,
        title: changes.title,
        type: changes.type,
        currency: changes.currency,
        updatedAt: new Date().toISOString(),
      };
    });
    setWallets(updatedList);
  }

  function deleteWallet(id) {
    const remaining = wallets.filter((w) => {
      return w.id !== id;
    });
    setWallets(remaining);
  }

  return (
    <WalletsContext.Provider
      value={{ wallets, setWallets, addWallet, updateWallet, deleteWallet, isLoading }}
    >
      {props.children}
    </WalletsContext.Provider>
  );
}

export function useWallets() {
  return useContext(WalletsContext);
}

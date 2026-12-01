import { createContext, useContext, useState, useEffect } from "react";
import { mockTransactions } from "../data/mock-transactions";
import { loadData, saveData } from "../lib/storage";

const TRANSACTIONS_KEY = "transactions";
const TransactionsContext = createContext(null);


export function TransactionsProvider(props) {
  const [transactions, setTransactions] = useState(mockTransactions);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTransactions() {
      try {
        const savedTransactions = await loadData(TRANSACTIONS_KEY);
        if (savedTransactions !== null) {
          setTransactions(savedTransactions);
        }
      } catch (error) {
        console.error("Error loading transactions:", error);
      }
      finally {
        setIsLoading(false);
      }
    }
    loadTransactions();
  }, []);

  useEffect( () => {
      if (isLoading) {  
        return;
      }
      saveData(TRANSACTIONS_KEY, transactions)  
      .catch((error) => {
      console.error("Error saving transactions:", error);
      })
  }, 
  [transactions, isLoading]);
    

  function addTransaction(transaction) {
    const id = transactions.map((t) => {
        return parseInt(t.id);
    })
    let newId = 0;
    if (id.length > 0) {
        newId = Math.max(...id);
    }
    newId += 1;


    const newTransaction = {
      id: newId.toString(),
      type: transaction.type,
      title: transaction.title,
      amount: transaction.amount,
      currency: transaction.currency,
      notes: transaction.notes,
      // Only set for savings that were added to a goal
      goalId: transaction.goalId,
      // The wallet (cash, card...) the money moved in or out of, if one was picked
      walletId: transaction.walletId,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTransactions([newTransaction, ...transactions]);
  }

  // Replace the fields of one transaction, keeping its id and dates.
  function updateTransaction(id, changes) {
    const updatedList = transactions.map((t) => {
      if (t.id !== id) {
        return t;
      }
      return {
        ...t,
        type: changes.type,
        title: changes.title,
        amount: changes.amount,
        currency: changes.currency,
        notes: changes.notes,
        goalId: changes.goalId,
        walletId: changes.walletId,
        updatedAt: new Date().toISOString(),
      };
    });
    setTransactions(updatedList);
  }

  // Remove one transaction by keeping every other one.
  function deleteTransaction(id) {
    const remaining = transactions.filter((t) => {
      return t.id !== id;
    });
    setTransactions(remaining);
  }

  return (
    <TransactionsContext.Provider
      value={{ transactions, setTransactions, addTransaction, updateTransaction, deleteTransaction, isLoading }}
    >
      {props.children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  return useContext(TransactionsContext);
}

import { createContext, useContext, useState, useEffect } from "react";
import { mockTransactions } from "../data/mock-transactions";
import { loadData, saveData } from "../lib/storage";

const TransactionsContext = createContext(null);


export function TransactionsProvider(props) {
  const [transactions, setTransactions] = useState(mockTransactions);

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
        updatedAt: new Date().toISOString(),
      };
    });
    setTransactions(updatedList);
  }

  return (
    <TransactionsContext.Provider
      value={{ transactions, setTransactions, addTransaction, updateTransaction }}
    >
      {props.children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  return useContext(TransactionsContext);
}

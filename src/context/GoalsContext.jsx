import { createContext, useContext, useState, useEffect } from "react";
import { mockGoals } from "../data/mock-goals";
import { loadData, saveData } from "../lib/storage";

const GOALS_KEY = "goals";
const GoalsContext = createContext(null);

// Shares the savings goals with every screen, the same way
// TransactionsContext shares the transactions.
export function GoalsProvider(props) {
  const [goals, setGoals] = useState(mockGoals);
  const [isLoading, setIsLoading] = useState(true);

  // Load the saved goals once, when the app starts
  useEffect(() => {
    async function loadGoals() {
      try {
        const savedGoals = await loadData(GOALS_KEY);
        if (savedGoals !== null) {
          setGoals(savedGoals);
        }
      } catch (error) {
        console.error("Error loading goals:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadGoals();
  }, []);

  // Save the goals every time they change, but not before loading has finished
  useEffect(() => {
    if (isLoading) {
      return;
    }
    saveData(GOALS_KEY, goals).catch((error) => {
      console.error("Error saving goals:", error);
    });
  }, [goals, isLoading]);

  function addGoal(goal) {
    const ids = goals.map((g) => {
      return parseInt(g.id);
    });
    let newId = 0;
    if (ids.length > 0) {
      newId = Math.max(...ids);
    }
    newId += 1;

    const newGoal = {
      id: newId.toString(),
      title: goal.title,
      target: goal.target,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setGoals([...goals, newGoal]);
  }

  function updateGoal(id, changes) {
    const updatedList = goals.map((g) => {
      if (g.id !== id) {
        return g;
      }
      return {
        ...g,
        title: changes.title,
        target: changes.target,
        updatedAt: new Date().toISOString(),
      };
    });
    setGoals(updatedList);
  }

  function deleteGoal(id) {
    const remaining = goals.filter((g) => {
      return g.id !== id;
    });
    setGoals(remaining);
  }

  return (
    <GoalsContext.Provider
      value={{ goals, setGoals, addGoal, updateGoal, deleteGoal, isLoading }}
    >
      {props.children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  return useContext(GoalsContext);
}

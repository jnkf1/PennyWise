import AsyncStorage from "@react-native-async-storage/async-storage";

export async function loadData(key) {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Error loading data:", error);
    throw error;
  }
}

export async function saveData(key, data) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving data:", error);
    throw error;
  }
}

export async function deleteData(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error("Error deleting data:", error);
    throw error;
  }
}

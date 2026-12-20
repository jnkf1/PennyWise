import { Ionicons } from "@react-native-vector-icons/ionicons";
import { createContext, useContext, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/theme";

// A toast is a small message that appears at the bottom of the screen for a
// moment and goes away on its own, such as "Transaction added".
// It lives here, above all the screens, so it stays visible while a form closes.

const ToastContext = createContext(null);

// How long the message stays fully visible, and how long it takes to fade out
const VISIBLE_MS = 2000;
const FADE_MS = 300;

export function ToastProvider(props) {
  const [message, setMessage] = useState("");
  // 1 is fully visible, 0 is invisible
  const [opacity] = useState(() => new Animated.Value(0));
  // The timer that starts the fade, kept so a new toast can cancel the old one
  const timer = useRef(null);

  function showToast(text) {
    if (timer.current !== null) {
      clearTimeout(timer.current);
    }

    setMessage(text);
    opacity.setValue(1);

    timer.current = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_MS,
        useNativeDriver: true,
      }).start(() => {
        setMessage("");
      });
    }, VISIBLE_MS);
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      <View style={styles.container}>
        {props.children}

        {message.length > 0 && (
          // pointerEvents="none": presses go through to the screen underneath
          <Animated.View style={[styles.toast, { opacity: opacity }]} pointerEvents="none">
            <Ionicons name="checkmark-circle" size={20} color={colors.mint} />
            <Text style={styles.text}>{message}</Text>
          </Animated.View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toast: {
    position: "absolute",
    bottom: 110,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.forest,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 18,
    maxWidth: "88%",
  },
  text: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 8,
  },
});

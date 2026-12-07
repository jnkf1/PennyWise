import { Alert, Platform } from "react-native";

// Alert.alert does nothing on web, so fall back to the browser dialogs there.
export function showAlert(title, message, buttons) {
  if (Platform.OS !== "web") {
    Alert.alert(title, message, buttons);
    return;
  }

  const text = message ? `${title}\n\n${message}` : title;
  const list = buttons || [];
  const cancelButton = list.find((b) => b.style === "cancel");
  const confirmButton = list.find((b) => b.style !== "cancel");

  if (list.length < 2) {
    window.alert(text);
    if (list[0] && list[0].onPress) list[0].onPress();
    return;
  }

  const chosen = window.confirm(text) ? confirmButton : cancelButton;
  if (chosen && chosen.onPress) chosen.onPress();
}

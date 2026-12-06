import { StyleSheet } from "react-native";
import { colors } from "./theme";

export const tabBarColors = {
  active: colors.forest,
  inactive: colors.muted,
  activePill: colors.mint,
};

export const tabBarStyles = StyleSheet.create({
  bar: {
    backgroundColor: colors.white,
    borderTopWidth: 0,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    paddingHorizontal: 6,
    shadowColor: colors.forest,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
  },
  item: {
    borderRadius: 14,
    marginHorizontal: 3,
    paddingVertical: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  centerSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  centerButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.emerald,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.forest,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  centerButtonPressed: {
    backgroundColor: colors.forest,
  },
});

export const tabBarContentHeight = 66;

export const centerIcon = {
  size: 30,
  color: colors.white,
};

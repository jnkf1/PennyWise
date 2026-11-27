// Styling for the bottom tab bar, matching the PennyWise mockup.
// Only visual values live here; the tab navigator itself is in (tabs)/_layout.jsx.
import { StyleSheet } from "react-native";
import { colors } from "./theme";

// Icon and label colours for the selected / unselected tabs.
export const tabBarColors = {
  active: colors.forest,
  inactive: colors.muted,
  activePill: colors.mint, // rounded highlight behind the selected tab
};

export const tabBarStyles = StyleSheet.create({
  // The bar itself: white, rounded top corners, soft shadow.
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
  // Each tab slot: the selected one gets the mint pill background.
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
  // Slot that holds the round "+" button in the middle of the bar.
  centerSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  // The round emerald "+" button.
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

// Height of the bar's own content. The layout adds the phone's bottom inset
// (gesture bar or back/home buttons) on top of this, so nothing is covered.
export const tabBarContentHeight = 66;

// Size and colour of the "+" icon inside the centre button.
export const centerIcon = {
  size: 30,
  color: colors.white,
};

import { Pressable, StyleSheet, Text, View } from "react-native";
export default function OptionPicker({ options, onChange, selected }) {
  function getStyle(value) {
    if (selected === value) {
      return [styles.filterButton, styles.activeFilterButton];
    }
    return [styles.filterButton];
  }
  // Styling only: the selected option gets white text
  function getTextStyle(value) {
    if (selected === value) {
      return [styles.filterText, styles.activeFilterText];
    }
    return styles.filterText;
  }
  return (
    <View style={styles.filters}>
      {options.map((option) => {
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[getStyle(option)]}
          >
            <Text style={getTextStyle(option)}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: "row",
    backgroundColor: "#E3F4EA",
    borderRadius: 14,
    padding: 4,
    marginVertical: 12,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  activeFilterButton: {
    backgroundColor: "#176B4D",
  },
  filterText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#123C2C",
    textTransform: "capitalize",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
});

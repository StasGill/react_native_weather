import React from "react";
import { View, Text, StyleSheet, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

const SettingsScreen = () => {
  const { theme, themeType, toggleTheme } = useTheme();
  const isDark = themeType === "dark";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <Text style={[styles.header, { color: theme.text }]}>Settings</Text>

      <View style={[styles.settingItem, { backgroundColor: theme.card }]}>
        <Text style={[styles.settingText, { color: theme.text }]}>
          Dark Mode
        </Text>
        <Switch
          trackColor={{ false: "#767577", true: theme.primary }}
          thumbColor={isDark ? "#fff" : "#f4f3f4"}
          ios_backgroundColor="#3e3e3e"
          onValueChange={toggleTheme}
          value={isDark}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 30,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderRadius: 15,
  },
  settingText: {
    fontSize: 18,
    fontWeight: "500",
  },
});

export default SettingsScreen;

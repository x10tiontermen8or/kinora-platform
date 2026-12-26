import React, { useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { BRAND, PILLARS, THEME } from "@kinora/config";

const TABS = ["Home", "Explore", "Swap", "Missions", "Profile"] as const;
type Tab = (typeof TABS)[number];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Android Preview · {activeTab}</Text>
        </View>

        <Text style={styles.brand}>{BRAND.name}</Text>
        <Text style={styles.tagline}>{BRAND.tagline}</Text>
        <Text style={styles.body}>{BRAND.description}</Text>

        <View style={styles.stack}>
          {PILLARS.map((p, idx) => (
            <View key={p.id} style={styles.card}>
              <Text style={styles.cardIndex}>0{idx + 1}</Text>
              <Text style={styles.cardTitle}>{p.title}</Text>
              <Text style={styles.cardBody}>{p.summary}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.navBar}>
        {TABS.map((tab) => {
          const active = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.navItem, active && styles.navItemActive]}
            >
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME.colors.canvas,
  },
  scroll: {
    padding: 24,
    paddingTop: 40,
    paddingBottom: 110,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: THEME.colors.borderStrong,
    backgroundColor: "rgba(139,92,246,0.14)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 20,
  },
  badgeText: {
    color: THEME.colors.violetBright,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  brand: {
    color: THEME.colors.textPrimary,
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: 4,
  },
  tagline: {
    color: THEME.colors.violetBright,
    fontSize: 18,
    fontWeight: "500",
    marginTop: 6,
  },
  body: {
    color: THEME.colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  stack: {
    marginTop: 28,
    gap: 12,
  },
  card: {
    backgroundColor: THEME.colors.card,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
  },
  cardIndex: {
    color: THEME.colors.blue,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  cardTitle: {
    color: THEME.colors.textPrimary,
    fontSize: 17,
    fontWeight: "600",
    marginTop: 4,
  },
  cardBody: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  navBar: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#0B101D",
    borderColor: THEME.colors.borderStrong,
    borderWidth: 1,
    borderRadius: 999,
    padding: 6,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 999,
  },
  navItemActive: {
    backgroundColor: "rgba(139,92,246,0.22)",
  },
  navLabel: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    fontWeight: "500",
  },
  navLabelActive: {
    color: THEME.colors.textPrimary,
    fontWeight: "600",
  },
});

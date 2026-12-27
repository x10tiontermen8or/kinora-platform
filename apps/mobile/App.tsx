import React, { useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { BRAND, PILLARS } from "@kinora/config";

const TABS = ["Home", "Explore", "Swap", "Missions", "Profile"] as const;
type Tab = (typeof TABS)[number];

const PALETTES = {
  obsidian: { name: "Obsidian", bg: "#05070D", card: "#101726", accent: "#8B5CF6", accentSoft: "#A78BFA" },
  slate: { name: "Slate", bg: "#07080B", card: "#0E1116", accent: "#10B981", accentSoft: "#34D399" },
  amber: { name: "Amber", bg: "#080706", card: "#12100D", accent: "#F59E0B", accentSoft: "#FBBF24" },
} as const;
type PaletteKey = keyof typeof PALETTES;

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [paletteKey, setPaletteKey] = useState<PaletteKey>("obsidian");
  const p = PALETTES[paletteKey];

  const cyclePalette = () => {
    const keys: PaletteKey[] = ["obsidian", "slate", "amber"];
    setPaletteKey(keys[(keys.indexOf(paletteKey) + 1) % keys.length]);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: p.bg }]}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Text style={[styles.brand, { color: "#F4F6FB" }]}>{BRAND.name}</Text>
          <TouchableOpacity
            onPress={cyclePalette}
            style={[styles.themeBtn, { borderColor: p.accent }]}
          >
            <View style={[styles.dot, { backgroundColor: p.accent }]} />
            <Text style={styles.themeText}>{p.name}</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.tagline, { color: p.accentSoft }]}>{BRAND.tagline}</Text>
        <Text style={styles.body}>{BRAND.description}</Text>

        {activeTab === "Home" && (
          <View style={styles.stack}>
            {PILLARS.map((item, idx) => (
              <View key={item.id} style={[styles.card, { backgroundColor: p.card }]}>
                <Text style={[styles.cardIndex, { color: p.accentSoft }]}>0{idx + 1}</Text>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardBody}>{item.summary}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === "Explore" && (
          <View style={styles.stack}>
            {[
              { name: "Ananya Verma", match: "96%", offer: "UI/UX Design", need: "Arduino & IoT" },
              { name: "Rohan Mehta", match: "92%", offer: "Growth Marketing", need: "UI/UX Design" },
              { name: "Meera Nair", match: "93%", offer: "Frontend Dev", need: "Backend APIs" },
            ].map((m) => (
              <View key={m.name} style={[styles.card, { backgroundColor: p.card }]}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>{m.name}</Text>
                  <Text style={[styles.score, { color: p.accentSoft }]}>{m.match}</Text>
                </View>
                <Text style={styles.cardBody}>Offers {m.offer} · Needs {m.need}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === "Swap" && (
          <View style={[styles.card, { backgroundColor: p.card, marginTop: 24 }]}>
            <Text style={[styles.cardIndex, { color: p.accentSoft }]}>3-WAY CIRCULAR LOOP</Text>
            <Text style={styles.cardTitle}>Gaurav → Rohan → Ananya → Gaurav</Text>
            <Text style={styles.cardBody}>Mutual confirmation required before credits or proof unlock.</Text>
          </View>
        )}

        {activeTab === "Missions" && (
          <View style={[styles.card, { backgroundColor: p.card, marginTop: 24 }]}>
            <Text style={[styles.cardIndex, { color: p.accentSoft }]}>IN PROGRESS · 240 CR POOL</Text>
            <Text style={styles.cardTitle}>Launch Site & Waitlist v1</Text>
            <Text style={styles.cardBody}>4 contributors · Kanban synced with web & Supabase.</Text>
          </View>
        )}

        {activeTab === "Profile" && (
          <View style={[styles.card, { backgroundColor: p.card, marginTop: 24 }]}>
            <Text style={[styles.cardIndex, { color: p.accentSoft }]}>VERIFIED BUILDER · 100 CR</Text>
            <Text style={styles.cardTitle}>Gaurav Sharma</Text>
            <Text style={styles.cardBody}>Arduino & IoT · Backend APIs · PCB Design</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.navBar, { backgroundColor: p.card }]}>
        {TABS.map((tab) => {
          const active = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.navItem, active && { backgroundColor: `${p.accent}33` }]}
            >
              <Text style={[styles.navLabel, active && { color: "#FFFFFF", fontWeight: "600" }]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 24, paddingTop: 42, paddingBottom: 110 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 30, fontWeight: "700", letterSpacing: 4 },
  themeBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  dot: { width: 8, height: 8, borderRadius: 999 },
  themeText: { color: "#F4F6FB", fontSize: 11, fontWeight: "600" },
  tagline: { fontSize: 18, fontWeight: "500", marginTop: 10 },
  body: { color: "#9AA4BA", fontSize: 14, lineHeight: 20, marginTop: 10 },
  stack: { marginTop: 24, gap: 12 },
  card: { borderColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderRadius: 20, padding: 18 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  score: { fontSize: 14, fontWeight: "700" },
  cardIndex: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  cardTitle: { color: "#F4F6FB", fontSize: 16, fontWeight: "600", marginTop: 4 },
  cardBody: { color: "#9AA4BA", fontSize: 13, lineHeight: 19, marginTop: 6 },
  navBar: {
    position: "absolute",
    bottom: 16,
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    borderColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderRadius: 999,
    padding: 6,
  },
  navItem: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 999 },
  navLabel: { color: "#647088", fontSize: 11, fontWeight: "500" },
});

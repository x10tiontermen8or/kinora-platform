import React, { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { BRAND, PILLARS } from "@kinora/config";
import type { ExchangeStatus } from "@kinora/types";
import { mobileFetchOpenOpportunities } from "./src/lib/kinora-api";
import { MOBILE_SUPABASE_CONFIG } from "./src/lib/supabase";

const TABS = ["Home", "Explore", "Swap", "Gigs", "Profile"] as const;
type Tab = (typeof TABS)[number];

const THEMES = {
  dark: {
    name: "Dark",
    bg: "#09090B",
    card: "#141417",
    elevated: "#1C1C21",
    border: "rgba(255,255,255,0.1)",
    text: "#F5F5F4",
    muted: "#A1A1AA",
    accent: "#FF6600",
    btnText: "#09090B",
  },
  light: {
    name: "Light",
    bg: "#F8F6F2",
    card: "#FFFFFF",
    elevated: "#F1ECE4",
    border: "rgba(24,24,27,0.12)",
    text: "#18181B",
    muted: "#52525B",
    accent: "#FF6600",
    btnText: "#FFFFFF",
  },
} as const;

export default function App() {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<"light" | "dark">(systemScheme === "light" ? "light" : "dark");
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [gigs, setGigs] = useState<Array<{ id: string; title: string; org: string; kind: string; budget_label: string; location: string }>>([]);
  const t = THEMES[mode];
  const sampleStatus: ExchangeStatus = "ACCEPTED";

  useEffect(() => {
    if (MOBILE_SUPABASE_CONFIG.isConfigured()) {
      void mobileFetchOpenOpportunities().then(setGigs).catch(() => {});
    }
  }, []);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Text style={[styles.brand, { color: t.text }]}>{BRAND.name}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Toggle Light or Dark theme"
            onPress={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
            style={[styles.themeBtn, { borderColor: t.accent, backgroundColor: t.card }]}
          >
            <View style={[styles.dot, { backgroundColor: t.accent }]} />
            <Text style={[styles.themeText, { color: t.text }]}>{t.name}</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.tagline, { color: t.accent }]}>{BRAND.tagline}</Text>
        <Text style={[styles.body, { color: t.muted }]}>{BRAND.description}</Text>

        {activeTab === "Home" && (
          <View style={styles.stack}>
            {PILLARS.map((item, idx) => (
              <View key={item.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                <Text style={[styles.cardIndex, { color: t.accent }]}>0{idx + 1}</Text>
                <Text style={[styles.cardTitle, { color: t.text }]}>{item.title}</Text>
                <Text style={[styles.cardBody, { color: t.muted }]}>{item.summary}</Text>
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
              <View key={m.name} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.cardTitle, { color: t.text }]}>{m.name}</Text>
                  <Text style={[styles.score, { color: t.accent }]}>{m.match}</Text>
                </View>
                <Text style={[styles.cardBody, { color: t.muted }]}>
                  Offers {m.offer} · Needs {m.need}
                </Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === "Swap" && (
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, marginTop: 24 }]}>
            <Text style={[styles.cardIndex, { color: t.accent }]}>3-WAY LOOP · {sampleStatus}</Text>
            <Text style={[styles.cardTitle, { color: t.text }]}>Gaurav → Rohan → Ananya → Gaurav</Text>
            <Text style={[styles.cardBody, { color: t.muted }]}>
              Row-locked Postgres RPCs enforce mutual sign-off before credits settle.
            </Text>
          </View>
        )}

        {activeTab === "Gigs" && (
          <View style={styles.stack}>
            {gigs.length === 0 ? (
              <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                <Text style={[styles.cardIndex, { color: t.accent }]}>
                  {MOBILE_SUPABASE_CONFIG.isConfigured() ? "LIVE BOARD" : "CONFIGURE EXPO ENV"}
                </Text>
                <Text style={[styles.cardTitle, { color: t.text }]}>Paid Gigs &amp; Milestone Escrow</Text>
                <Text style={[styles.cardBody, { color: t.muted }]}>
                  Set EXPO_PUBLIC_SUPABASE_URL &amp; EXPO_PUBLIC_SUPABASE_ANON_KEY to load live listings from Supabase.
                </Text>
              </View>
            ) : (
              gigs.map((g) => (
                <View key={g.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.cardIndex, { color: t.accent }]}>{g.kind}</Text>
                    <Text style={[styles.score, { color: "#10B981" }]}>{g.budget_label}</Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: t.text }]}>{g.title}</Text>
                  <Text style={[styles.cardBody, { color: t.muted }]}>
                    {g.org} · {g.location}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === "Profile" && (
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, marginTop: 24 }]}>
            <Text style={[styles.cardIndex, { color: t.accent }]}>NON-CASH WALLET · +100 CR STARTER</Text>
            <Text style={[styles.cardTitle, { color: t.text }]}>KINORA Member</Text>
            <Text style={[styles.cardBody, { color: t.muted }]}>
              Synced with transfer_credits_by_username &amp; claim_referral_bonus RPCs via kinora-api.ts.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.navBar, { backgroundColor: t.card, borderColor: t.border }]}>
        {TABS.map((tab) => {
          const active = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.navItem, active && { backgroundColor: t.accent }]}
            >
              <Text style={[styles.navLabel, { color: active ? "#FFFFFF" : t.muted, fontWeight: active ? "700" : "500" }]}>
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
  brand: { fontSize: 28, fontWeight: "800", letterSpacing: 4 },
  themeBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  dot: { width: 8, height: 8, borderRadius: 999 },
  themeText: { fontSize: 11, fontWeight: "600" },
  tagline: { fontSize: 17, fontWeight: "600", marginTop: 10 },
  body: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  stack: { marginTop: 24, gap: 12 },
  card: { borderWidth: 1, borderRadius: 18, padding: 18 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  score: { fontSize: 13, fontWeight: "700" },
  cardIndex: { fontSize: 10, fontWeight: "700", letterSpacing: 1.4 },
  cardTitle: { fontSize: 16, fontWeight: "600", marginTop: 4 },
  cardBody: { fontSize: 13, lineHeight: 19, marginTop: 6 },
  navBar: {
    position: "absolute",
    bottom: 16,
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 999,
    padding: 6,
  },
  navItem: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 999 },
  navLabel: { fontSize: 11 },
});

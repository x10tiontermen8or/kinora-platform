import React, { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { BRAND, PILLARS } from "@kinora/config";
import type { ExchangeStatus } from "@kinora/types";
import {
  mobileFetchActivePoll,
  mobileFetchCommunityChapters,
  mobileFetchOpenOpportunities,
  mobileFetchProofFeed,
  mobileFetchSkillDrops,
} from "./src/lib/kinora-api";
import { MOBILE_SUPABASE_CONFIG } from "./src/lib/supabase";

const TABS = ["Home", "Community", "Feed", "Gigs", "Profile"] as const;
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
    glow: "rgba(255,102,0,0.28)",
    btnText: "#09090B",
  },
  light: {
    name: "Light",
    bg: "#F6F6EF",
    card: "#FFFFFF",
    elevated: "#EDECE4",
    border: "rgba(24,24,27,0.12)",
    text: "#18181B",
    muted: "#52525B",
    accent: "#FF6600",
    glow: "rgba(139,92,246,0.34)",
    btnText: "#FFFFFF",
  },
} as const;

export default function App() {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<"light" | "dark">(systemScheme === "light" ? "light" : "dark");
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [gigs, setGigs] = useState<Array<{ id: string; title: string; org: string; kind: string; budget_label: string; location: string }>>([]);
  const [chapters, setChapters] = useState<Array<{ id: string; name: string; city: string; member_count: number; verified: boolean }>>([]);
  const [drops, setDrops] = useState<Array<{ id: string; title: string; credit_reward: number; ends_at: string }>>([]);
  const [poll, setPoll] = useState<{ id: string; question: string; options: Array<{ id: string; label: string }> } | null>(null);
  const [posts, setPosts] = useState<Array<{ id: string; author_name: string; title: string; summary: string; artifact: string; tag: string; verified: boolean }>>([]);
  const [localVote, setLocalVote] = useState<string | null>(null);
  const t = THEMES[mode];
  const sampleStatus: ExchangeStatus = "ACCEPTED";

  useEffect(() => {
    if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return;
    void Promise.all([
      mobileFetchOpenOpportunities().then(setGigs).catch(() => {}),
      mobileFetchCommunityChapters().then(setChapters).catch(() => {}),
      mobileFetchSkillDrops().then(setDrops).catch(() => {}),
      mobileFetchActivePoll().then(setPoll).catch(() => {}),
      mobileFetchProofFeed().then(setPosts).catch(() => {}),
    ]);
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
            style={[styles.themeBtn, { borderColor: t.glow, backgroundColor: t.card }]}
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
            <View style={[styles.card, { backgroundColor: t.elevated, borderColor: t.glow }]}>
              <Text style={[styles.cardIndex, { color: t.accent }]}>LIVE PARITY · {sampleStatus}</Text>
              <Text style={[styles.cardTitle, { color: t.text }]}>Synced With Web Schema</Text>
              <Text style={[styles.cardBody, { color: t.muted }]}>
                Community polls, Proof Feed upvotes, Messaging v2 reactions, and User Preferences sync directly with Supabase.
              </Text>
            </View>
          </View>
        )}

        {activeTab === "Community" && (
          <View style={styles.stack}>
            <View style={[styles.card, { backgroundColor: t.card, borderColor: t.glow }]}>
              <Text style={[styles.cardIndex, { color: t.accent }]}>ACTIVE POLL</Text>
              <Text style={[styles.cardTitle, { color: t.text }]}>{poll?.question ?? "Next Weekend Skill-Drop Theme"}</Text>
              <View style={styles.pollList}>
                {(poll?.options ?? [
                  { id: "hardware", label: "ESP32 & Hardware Sprint" },
                  { id: "design", label: "Design Systems & Motion" },
                  { id: "ai", label: "AI Agents & Prompts" },
                ]).map((opt) => {
                  const selected = localVote === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => setLocalVote(selected ? null : opt.id)}
                      style={[
                        styles.pollBtn,
                        {
                          borderColor: selected ? t.accent : t.border,
                          backgroundColor: selected ? t.elevated : t.bg,
                        },
                      ]}
                    >
                      <Text style={{ color: selected ? t.accent : t.text, fontSize: 13, fontWeight: "600" }}>
                        {selected ? "✓ " : ""}{opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {(chapters.length > 0 ? chapters : [
              { id: "c1", name: "Bengaluru Builders Club", city: "Bengaluru", member_count: 142, verified: true },
              { id: "c2", name: "IIT Bombay Maker Circle", city: "Mumbai", member_count: 98, verified: true },
            ]).map((c) => (
              <View key={c.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.cardTitle, { color: t.text }]}>{c.name}</Text>
                  <Text style={[styles.score, { color: c.verified ? "#10B981" : t.muted }]}>
                    {c.verified ? "Verified" : "Open"}
                  </Text>
                </View>
                <Text style={[styles.cardBody, { color: t.muted }]}>
                  {c.city} · {c.member_count} builders
                </Text>
              </View>
            ))}

            {drops.slice(0, 2).map((d) => (
              <View key={d.id} style={[styles.card, { backgroundColor: t.elevated, borderColor: t.border }]}>
                <Text style={[styles.cardIndex, { color: t.accent }]}>SKILL DROP · +{d.credit_reward} CR</Text>
                <Text style={[styles.cardTitle, { color: t.text }]}>{d.title}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === "Feed" && (
          <View style={styles.stack}>
            {(posts.length > 0 ? posts : [
              {
                id: "p1",
                author_name: "Meera Nair",
                title: "Force-Directed 3-Way Skill Constellation",
                summary: "Draggable spring physics and circular swap particle beams.",
                artifact: "GITHUB_PR",
                tag: "Frontend",
                verified: true,
              },
              {
                id: "p2",
                author_name: "Kabir Rao",
                title: "ESP32 Air Quality Enclosure v2",
                summary: "CNC-ready aluminum enclosure with snap-fit OLED mount.",
                artifact: "FIGMA",
                tag: "Hardware",
                verified: true,
              },
            ]).map((post) => (
              <View key={post.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.cardIndex, { color: t.accent }]}>{post.artifact.replace("_", " ")} · {post.tag}</Text>
                  {post.verified && <Text style={[styles.score, { color: "#10B981" }]}>Verified</Text>}
                </View>
                <Text style={[styles.cardTitle, { color: t.text }]}>{post.title}</Text>
                <Text style={[styles.cardBody, { color: t.muted }]}>{post.author_name} — {post.summary}</Text>
              </View>
            ))}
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
                  <Text style={[styles.cardBody, { color: t.muted }]}>{g.org} · {g.location}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === "Profile" && (
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, marginTop: 24 }]}>
            <Text style={[styles.cardIndex, { color: t.accent }]}>CROSS-DEVICE SYNC READY</Text>
            <Text style={[styles.cardTitle, { color: t.text }]}>KINORA Member</Text>
            <Text style={[styles.cardBody, { color: t.muted }]}>
              Synced with transfer_credits_by_username, claim_referral_bonus, mobileVotePoll, mobileToggleProofUpvote, mobileReactToMessage, and mobileSavePreferences via kinora-api.ts.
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
              <Text style={[styles.navText, { color: active ? "#FFFFFF" : t.muted }]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 100 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 22, fontWeight: "800", letterSpacing: 1.5 },
  themeBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  themeText: { fontSize: 12, fontWeight: "600" },
  tagline: { marginTop: 18, fontSize: 24, fontWeight: "700" },
  body: { marginTop: 8, fontSize: 14, lineHeight: 20 },
  stack: { marginTop: 22, gap: 12 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 4 },
  cardIndex: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  cardBody: { fontSize: 13, lineHeight: 18 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  score: { fontSize: 12, fontWeight: "700" },
  pollList: { marginTop: 10, gap: 8 },
  pollBtn: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  navBar: { position: "absolute", left: 16, right: 16, bottom: 20, borderWidth: 1, borderRadius: 999, flexDirection: "row", padding: 6, justifyContent: "space-between" },
  navItem: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 999 },
  navText: { fontSize: 11, fontWeight: "700" },
});

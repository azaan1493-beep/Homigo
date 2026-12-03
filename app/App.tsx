import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, useColorScheme, View,
} from "react-native";
import type { ScrollViewInstance } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BUDDIES, Buddy, TOPICS, welcome } from "./src/buddies";

// Where the server runs. On a real phone use your computer's LAN IP, e.g. http://192.168.1.20:8787
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

type Msg = { role: "user" | "assistant"; content: string };
type Saved = { chats: Record<string, Msg[]>; cities: Record<string, string> };

const light = { bg: "#eef1f6", card: "#ffffff", ink: "#151b2c", muted: "#5b6478", line: "#d9dee8", bubble: "#f1f3f8" };
const dark = { bg: "#0e1220", card: "#161b2c", ink: "#e8ebf3", muted: "#9aa3b8", line: "#283049", bubble: "#1f2539" };

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const t = useColorScheme() === "dark" ? dark : light;
  const [current, setCurrent] = useState<Buddy | null>(null);
  const [saved, setSaved] = useState<Saved>({ chats: {}, cities: {} });

  useEffect(() => {
    AsyncStorage.getItem("homigo").then((s) => s && setSaved(JSON.parse(s))).catch(() => {});
  }, []);
  const update = (fn: (s: Saved) => Saved) =>
    setSaved((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem("homigo", JSON.stringify(next)).catch(() => {});
      return next;
    });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      {current ? (
        <Chat t={t} b={current} saved={saved} update={update} onBack={() => setCurrent(null)} />
      ) : (
        <Picker t={t} saved={saved} onPick={setCurrent} />
      )}
    </SafeAreaView>
  );
}

function Picker({ t, saved, onPick }: { t: typeof light; saved: Saved; onPick: (b: Buddy) => void }) {
  return (
    <FlatList
      data={BUDDIES}
      keyExtractor={(b) => b.code}
      contentContainerStyle={{ padding: 16, gap: 10 }}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Text style={[s.title, { color: t.ink }]}>Homigo</Text>
          <Text style={{ color: t.muted, fontSize: 15, marginTop: 4 }}>
            Pick where you're studying. Each country has its own local AI buddy for food, deals, friends and everything else.
          </Text>
        </View>
      }
      renderItem={({ item: b }) => {
        const count = saved.chats[b.code]?.length ?? 0;
        return (
          <Pressable
            onPress={() => onPick(b)}
            style={({ pressed }) => [s.row, { backgroundColor: t.card, borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={[s.badge, { backgroundColor: b.color }]}><Text style={s.badgeText}>{b.badge}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[s.rowTitle, { color: t.ink }]}>{b.country}</Text>
              <Text style={{ color: t.muted, fontSize: 13 }}>
                Chat with {b.buddy}{count ? ` · ${Math.ceil(count / 2)} questions asked` : ""}
              </Text>
            </View>
            <Text style={{ color: t.muted, fontSize: 12, fontWeight: "600" }}>{b.currency}</Text>
          </Pressable>
        );
      }}
    />
  );
}

function Chat({ t, b, saved, update, onBack }: {
  t: typeof light; b: Buddy; saved: Saved; update: (fn: (s: Saved) => Saved) => void; onBack: () => void;
}) {
  const msgs = saved.chats[b.code] ?? [];
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = useRef<ScrollViewInstance>(null);
  const city = saved.cities[b.code] ?? "";

  const setMsgs = (m: Msg[]) => update((st) => ({ ...st, chats: { ...st.chats, [b.code]: m } }));

  async function ask(q: string) {
    q = q.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: b.code, city, messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setMsgs([...next, { role: "assistant", content: data.reply }]);
    } catch (e: any) {
      setError(e?.message?.includes("Network") ? `Can't reach the server at ${API_URL}.` : e?.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50); }, [msgs.length, busy]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* Header */}
      <View style={[s.header, { borderColor: t.line, backgroundColor: t.card }]}>
        <Pressable onPress={onBack} hitSlop={12}><Text style={{ color: b.color, fontSize: 16, fontWeight: "600" }}>‹ Countries</Text></Pressable>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 10 }}>
          <View style={[s.avatar, { backgroundColor: b.color }]}><Text style={s.avatarText}>{b.buddy[0]}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={[s.rowTitle, { color: t.ink, fontSize: 18 }]}>{b.buddy} · {b.country}</Text>
            <Text style={{ color: t.muted, fontSize: 12 }}>Emergency {b.emergency} · {b.currency}</Text>
          </View>
          {msgs.length > 0 && (
            <Pressable onPress={() => setMsgs([])} hitSlop={8}><Text style={{ color: t.muted, fontSize: 13 }}>Clear</Text></Pressable>
          )}
        </View>
        <TextInput
          value={city}
          onChangeText={(v) => update((st) => ({ ...st, cities: { ...st.cities, [b.code]: v } }))}
          placeholder={`Your city / uni (e.g. ${b.city})`}
          placeholderTextColor={t.muted}
          style={[s.city, { color: t.ink, borderColor: t.line, backgroundColor: t.bg }]}
        />
      </View>

      {/* Messages */}
      <ScrollView ref={list} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Bubble t={t} b={b} m={{ role: "assistant", content: welcome(b) }} />
        {msgs.map((m, i) => <Bubble key={i} t={t} b={b} m={m} />)}
        {busy && (
          <View style={[s.bubble, { backgroundColor: t.bubble, flexDirection: "row", gap: 8, alignItems: "center" }]}>
            <ActivityIndicator color={b.color} /><Text style={{ color: t.muted }}>{b.buddy} is typing…</Text>
          </View>
        )}
        {!!error && <Text style={{ color: "#d64545", textAlign: "center", fontSize: 13 }}>{error}</Text>}
      </ScrollView>

      {/* Topics */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingVertical: 8 }}>
        {TOPICS.map(([label, q]) => (
          <Pressable key={label} onPress={() => ask(q)} disabled={busy}
            style={[s.chip, { borderColor: t.line, backgroundColor: t.card }]}>
            <Text style={{ color: t.ink, fontSize: 13, fontWeight: "500" }}>{label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Composer */}
      <View style={[s.composer, { borderColor: t.line, backgroundColor: t.card }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={`Ask ${b.buddy} anything…`}
          placeholderTextColor={t.muted}
          multiline
          style={[s.input, { color: t.ink, backgroundColor: t.bg, borderColor: t.line }]}
        />
        <Pressable onPress={() => ask(text)} disabled={busy || !text.trim()}
          style={[s.send, { backgroundColor: b.color, opacity: busy || !text.trim() ? 0.5 : 1 }]}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

// Renders the small bit of markdown the buddy uses: **bold** and "-" bullets.
function Bubble({ t, b, m }: { t: typeof light; b: Buddy; m: Msg }) {
  const mine = m.role === "user";
  const color = mine ? "#fff" : t.ink;
  return (
    <View style={[s.bubble, mine ? { backgroundColor: b.color, alignSelf: "flex-end", borderTopRightRadius: 4 } : { backgroundColor: t.bubble, borderTopLeftRadius: 4 }]}>
      {m.content.split("\n").filter((l) => l.trim()).map((line, i) => {
        const bullet = /^\s*(?:[-*•]|\d+\.)\s+/.test(line);
        const body = line.replace(/^\s*(?:[-*•]|\d+\.)\s+/, "").replace(/^#+\s*/, "");
        const parts = body.split(/\*\*(.+?)\*\*/g);
        return (
          <Text key={i} style={{ color, fontSize: 15, lineHeight: 21, marginTop: i ? 4 : 0, paddingLeft: bullet ? 12 : 0 }}>
            {bullet ? "• " : ""}
            {parts.map((p, j) => <Text key={j} style={j % 2 ? { fontWeight: "700" } : undefined}>{p}</Text>)}
          </Text>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.5 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 14, borderWidth: 1 },
  rowTitle: { fontSize: 16, fontWeight: "700" },
  badge: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  city: { marginTop: 10, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  bubble: { maxWidth: "85%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, alignSelf: "flex-start" },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  composer: { flexDirection: "row", gap: 8, padding: 10, borderTopWidth: 1, alignItems: "flex-end" },
  input: { flex: 1, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, maxHeight: 120 },
  send: { borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12 },
});

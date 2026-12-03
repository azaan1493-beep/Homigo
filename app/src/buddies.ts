// What the app shows for each country. The AI personality lives on the server (server/buddies.js).
export type Buddy = {
  code: string; country: string; buddy: string; city: string;
  currency: string; emergency: string; hello: string; color: string; badge: string;
};

export const BUDDIES: Buddy[] = [
  { code: "my", country: "Malaysia", buddy: "Aina", city: "Kuala Lumpur", currency: "MYR", emergency: "999", hello: "Apa khabar!", color: "#0f7a5c", badge: "MY" },
  { code: "us", country: "United States", buddy: "Jordan", city: "New York", currency: "USD", emergency: "911", hello: "Hey, welcome!", color: "#2f5bea", badge: "US" },
  { code: "uk", country: "United Kingdom", buddy: "Ollie", city: "London", currency: "GBP", emergency: "999", hello: "Alright?", color: "#b3263e", badge: "UK" },
  { code: "au", country: "Australia", buddy: "Mia", city: "Sydney", currency: "AUD", emergency: "000", hello: "G'day!", color: "#c56f0e", badge: "AU" },
  { code: "fr", country: "France", buddy: "Léa", city: "Paris", currency: "EUR", emergency: "112", hello: "Salut !", color: "#3a4fc4", badge: "FR" },
  { code: "jp", country: "Japan", buddy: "Haruto", city: "Tokyo", currency: "JPY", emergency: "110 / 119", hello: "Yōkoso!", color: "#c2302a", badge: "JP" },
  { code: "de", country: "Germany", buddy: "Jonas", city: "Berlin", currency: "EUR", emergency: "112", hello: "Hallo!", color: "#3c3c3c", badge: "DE" },
  { code: "ru", country: "Russia", buddy: "Dasha", city: "Moscow", currency: "RUB", emergency: "112", hello: "Privet!", color: "#2d6aa1", badge: "RU" },
  { code: "cn", country: "China", buddy: "Wei", city: "Shanghai", currency: "CNY", emergency: "110 / 120", hello: "Nǐ hǎo!", color: "#c7271f", badge: "CN" },
  { code: "tr", country: "Turkey", buddy: "Elif", city: "Istanbul", currency: "TRY", emergency: "112", hello: "Merhaba!", color: "#d6323a", badge: "TR" },
  { code: "kr", country: "South Korea", buddy: "Minjun", city: "Seoul", currency: "KRW", emergency: "112 / 119", hello: "Annyeong!", color: "#1d4fa8", badge: "KR" },
];

export const TOPICS: [string, string][] = [
  ["🍜 Cheap eats", "Where can I find the cheapest good food near me? Give me specific chains, stall types and price ranges."],
  ["🏷️ Student deals", "What student discounts, apps and deals should I sign up for right away?"],
  ["👋 Making friends", "I'm new and don't know anyone. How do I actually make friends here, locals and other internationals?"],
  ["🚇 Getting around", "What's the cheapest way to get around? Which transport card or pass should I get?"],
  ["✅ First week", "Give me a first-week checklist: SIM card, bank, registration, everything I need to set up."],
  ["💼 Part-time work", "What are the rules for international students working part-time, and where do students find jobs?"],
  ["🎎 Culture tips", "What cultural do's and don'ts should I know so I don't embarrass myself?"],
  ["💰 Save money", "Give me your best money-saving hacks for a student on a tight budget."],
  ["🚑 Emergencies", "What are the emergency numbers and what do I do if I get sick or lose my passport?"],
];

export function welcome(b: Buddy) {
  return `${b.hello} I'm **${b.buddy}**, your student buddy for ${b.country}. Ask me about:\n- The cheapest places to eat and shop\n- Student deals and apps worth getting\n- Making friends, locals and internationals\n- Transport, paperwork, work rules and culture\nTap a topic below or just type your question.`;
}

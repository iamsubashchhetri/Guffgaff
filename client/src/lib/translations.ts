// Bilingual labels for the application
export const translations = {
  startChat: {
    nepali: "शुरु गर्नुहोस्",
    english: "Start Chat",
    both: "शुरु गर्नुहोस् / Start Chat",
  },
  connecting: {
    nepali: "जडान हुँदैछ...",
    english: "Connecting...",
    both: "जडान हुँदैछ... / Connecting...",
  },
  connected: {
    nepali: "जडान भयो",
    english: "Connected",
    both: "जडान भयो / Connected",
  },
  disconnect: {
    nepali: "विच्छेद गर्नुहोस्",
    english: "Disconnect",
    both: "Disconnect",
  },
  next: {
    nepali: "अर्को",
    english: "Next",
    both: "अर्को / Next",
  },
  chatEnded: {
    nepali: "च्याट समाप्त भयो",
    english: "Chat Ended",
    both: "च्याट समाप्त भयो / Chat Ended",
  },
  newChat: {
    nepali: "नयाँ च्याट",
    english: "New Chat",
    both: "नयाँ च्याट / New Chat",
  },
  goHome: {
    nepali: "घर फर्कनुहोस्",
    english: "Go Home",
    both: "घर फर्कनुहोस् / Go Home",
  },
  typing: {
    nepali: "टाइप गर्दै...",
    english: "Typing...",
    both: "टाइप गर्दै... / Typing...",
  },
  stranger: {
    nepali: "अपरिचित",
    english: "Stranger",
    both: "Stranger",
  },
  you: {
    nepali: "तपाईं",
    english: "You",
    both: "You",
  },
  language: {
    nepali: "भाषा",
    english: "Language",
    both: "Language",
  },
  settings: {
    nepali: "सेटिङहरू",
    english: "Settings",
    both: "सेटिङहरू / Settings",
  },
  report: {
    nepali: "रिपोर्ट गर्नुहोस्",
    english: "Report",
    both: "Report",
  },
  activeUsers: {
    nepali: "सक्रिय प्रयोगकर्ताहरू",
    english: "Active Users",
    both: "Active Users",
  },
  videoChat: {
    nepali: "भिडियो च्याट",
    english: "Video Chat",
    both: "Video Chat",
  },
  enableVideo: {
    nepali: "भिडियो सक्षम गर्नुहोस्",
    english: "Enable Video",
    both: "Enable Video",
  },
  searchingForPartner: {
    nepali: "साथी खोज्दै...",
    english: "Searching for partner...",
    both: "साथी खोज्दै... / Searching...",
  },
  typeMessage: {
    nepali: "सन्देश लेख्नुहोस्...",
    english: "Type a message...",
    both: "Type a message...",
  },
};

export function getBilingualText(key: keyof typeof translations, mode: "nepali" | "english" | "both" = "both"): string {
  return translations[key][mode];
}

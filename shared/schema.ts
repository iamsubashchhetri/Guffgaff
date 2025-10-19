import { z } from "zod";

// Language preference
export const languageSchema = z.enum(["nepali", "english", "both"]);
export type Language = z.infer<typeof languageSchema>;

// Chat message types
export const messageTypeSchema = z.enum(["text", "system", "emoji"]);
export type MessageType = z.infer<typeof messageTypeSchema>;

// Message schema
export const messageSchema = z.object({
  id: z.string(),
  senderId: z.string(),
  content: z.string(),
  type: messageTypeSchema,
  timestamp: z.number(),
  translatedContent: z.string().optional(),
  isModerated: z.boolean().optional(),
});
export type Message = z.infer<typeof messageSchema>;

// User preferences for matching
export const userPreferencesSchema = z.object({
  language: languageSchema,
  videoEnabled: z.boolean(),
});
export type UserPreferences = z.infer<typeof userPreferencesSchema>;

// WebSocket message types
export const wsMessageTypeSchema = z.enum([
  "join_queue",
  "leave_queue",
  "matched",
  "message",
  "typing",
  "stop_typing",
  "disconnect",
  "next",
  "report",
  "ice_candidate",
  "offer",
  "answer",
  "translate_request",
  "translate_response",
  "moderation_flag",
]);
export type WSMessageType = z.infer<typeof wsMessageTypeSchema>;

// WebSocket message payload
export const wsMessageSchema = z.object({
  type: wsMessageTypeSchema,
  payload: z.any(),
});
export type WSMessage = z.infer<typeof wsMessageSchema>;

// Report reason
export const reportReasonSchema = z.enum([
  "inappropriate_content",
  "harassment",
  "spam",
  "other",
]);
export type ReportReason = z.infer<typeof reportReasonSchema>;

// Report submission
export const reportSubmissionSchema = z.object({
  reason: reportReasonSchema,
  details: z.string().optional(),
  reportedUserId: z.string(),
});
export type ReportSubmission = z.infer<typeof reportSubmissionSchema>;

// Connection status
export const connectionStatusSchema = z.enum([
  "disconnected",
  "connecting",
  "connected",
  "matching",
]);
export type ConnectionStatus = z.infer<typeof connectionStatusSchema>;

// Chat session state
export interface ChatSession {
  partnerId: string;
  partnerLanguage: Language;
  messages: Message[];
  isTyping: boolean;
  videoEnabled: boolean;
}

// Analytics data
export interface AnalyticsData {
  activeUsers: number;
  usersInQueue: number;
  activeChats: number;
}

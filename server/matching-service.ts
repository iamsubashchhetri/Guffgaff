import { randomUUID } from "crypto";
import type { Language, UserPreferences } from "@shared/schema";

interface QueuedUser {
  id: string;
  socketId: string;
  preferences: UserPreferences;
  joinedAt: number;
}

interface ActiveChat {
  user1Id: string;
  user2Id: string;
  user1SocketId: string;
  user2SocketId: string;
  user1Preferences: UserPreferences;
  user2Preferences: UserPreferences;
  startedAt: number;
}

export class MatchingService {
  private queue: Map<string, QueuedUser> = new Map();
  private activeChats: Map<string, ActiveChat> = new Map();
  private userToChat: Map<string, string> = new Map(); // userId -> chatId

  // Add user to matching queue
  addToQueue(socketId: string, preferences: UserPreferences): string {
    const userId = randomUUID();
    const queuedUser: QueuedUser = {
      id: userId,
      socketId,
      preferences,
      joinedAt: Date.now(),
    };

    this.queue.set(userId, queuedUser);
    
    return userId;
  }

  // Remove user from queue
  removeFromQueue(userId: string): void {
    this.queue.delete(userId);
  }

  // Try to match a user with someone in the queue
  tryMatch(userId: string): ActiveChat | null {
    const user = this.queue.get(userId);
    if (!user) return null;

    // Find compatible match
    for (const [otherId, other] of this.queue.entries()) {
      if (otherId === userId) continue;

      // Check language compatibility
      if (this.isLanguageCompatible(user.preferences.language, other.preferences.language)) {
        // Check video compatibility
        const videoCompatible = user.preferences.videoEnabled === other.preferences.videoEnabled;
        
        if (videoCompatible) {
          // Create chat
          const chatId = randomUUID();
          const chat: ActiveChat = {
            user1Id: userId,
            user2Id: otherId,
            user1SocketId: user.socketId,
            user2SocketId: other.socketId,
            user1Preferences: user.preferences,
            user2Preferences: other.preferences,
            startedAt: Date.now(),
          };

          this.activeChats.set(chatId, chat);
          this.userToChat.set(userId, chatId);
          this.userToChat.set(otherId, chatId);

          // Remove both from queue
          this.queue.delete(userId);
          this.queue.delete(otherId);

          return chat;
        }
      }
    }

    return null;
  }

  // Check if languages are compatible
  private isLanguageCompatible(lang1: Language, lang2: Language): boolean {
    if (lang1 === "both" || lang2 === "both") return true;
    return lang1 === lang2;
  }

  // Get chat by user ID
  getChatByUserId(userId: string): ActiveChat | null {
    const chatId = this.userToChat.get(userId);
    if (!chatId) return null;
    return this.activeChats.get(chatId) || null;
  }

  // Get chat by socket ID
  getChatBySocketId(socketId: string): { chat: ActiveChat; userId: string; partnerId: string } | null {
    for (const [chatId, chat] of this.activeChats.entries()) {
      if (chat.user1SocketId === socketId) {
        return { chat, userId: chat.user1Id, partnerId: chat.user2Id };
      }
      if (chat.user2SocketId === socketId) {
        return { chat, userId: chat.user2Id, partnerId: chat.user1Id };
      }
    }
    return null;
  }

  // Get partner socket ID
  getPartnerSocketId(socketId: string): string | null {
    const result = this.getChatBySocketId(socketId);
    if (!result) return null;

    if (result.chat.user1SocketId === socketId) {
      return result.chat.user2SocketId;
    }
    return result.chat.user1SocketId;
  }

  // End chat
  endChat(userId: string): void {
    const chatId = this.userToChat.get(userId);
    if (!chatId) return;

    const chat = this.activeChats.get(chatId);
    if (chat) {
      this.userToChat.delete(chat.user1Id);
      this.userToChat.delete(chat.user2Id);
      this.activeChats.delete(chatId);
    }
  }

  // Get analytics
  getAnalytics() {
    return {
      activeUsers: this.queue.size + this.activeChats.size * 2,
      usersInQueue: this.queue.size,
      activeChats: this.activeChats.size,
    };
  }

  // Clean up disconnected user
  handleDisconnect(socketId: string): string | null {
    // Remove from queue
    for (const [userId, user] of this.queue.entries()) {
      if (user.socketId === socketId) {
        this.queue.delete(userId);
        return null;
      }
    }

    // End active chat and return partner socket ID
    const result = this.getChatBySocketId(socketId);
    if (result) {
      const partnerSocketId = this.getPartnerSocketId(socketId);
      this.endChat(result.userId);
      return partnerSocketId;
    }

    return null;
  }
}

export const matchingService = new MatchingService();

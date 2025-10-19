import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { randomUUID } from "crypto";
import { matchingService } from "./matching-service";
import { openaiService } from "./openai-service";
import type { WSMessage, UserPreferences, ReportSubmission } from "@shared/schema";

// Store socket to ID mapping
const socketToId = new Map<WebSocket, string>();
const idToSocket = new Map<string, WebSocket>();
const socketToUserId = new Map<WebSocket, string>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Analytics endpoint
  app.get("/api/analytics", (req, res) => {
    const analytics = matchingService.getAnalytics();
    res.json(analytics);
  });

  const httpServer = createServer(app);

  // WebSocket server following blueprint guidelines
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  console.log("[WebSocket] Server initialized on path: /ws");

  wss.on("connection", (ws: WebSocket) => {
    // Assign unique socket ID
    const socketId = randomUUID();
    socketToId.set(ws, socketId);
    idToSocket.set(socketId, ws);
    
    console.log("[WebSocket] New connection established:", socketId);

    ws.on("message", async (data: string) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        await handleWebSocketMessage(ws, socketId, message);
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      const socketId = socketToId.get(ws);
      if (socketId) {
        console.log("WebSocket closed:", socketId);
        
        // Get partner socket ID before cleanup
        const partnerSocketId = matchingService.handleDisconnect(socketId);
        
        // Notify partner
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);
          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify({
              type: "disconnect",
              payload: {},
            }));
          }
        }

        // Clean up mappings
        const userId = socketToUserId.get(ws);
        socketToId.delete(ws);
        idToSocket.delete(socketId);
        socketToUserId.delete(ws);
      }
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  async function handleWebSocketMessage(ws: WebSocket, socketId: string, message: WSMessage) {
    switch (message.type) {
      case "join_queue": {
        const preferences: UserPreferences = message.payload;
        const userId = matchingService.addToQueue(socketId, preferences);
        socketToUserId.set(ws, userId);

        console.log(`User ${userId} joined queue with preferences:`, preferences);

        // Try to find a match
        const chat = matchingService.tryMatch(userId);
        if (chat) {
          console.log(`Match found: ${chat.user1Id} <-> ${chat.user2Id}`);

          // Send "matched" to both users
          const user1Ws = idToSocket.get(chat.user1SocketId);
          const user2Ws = idToSocket.get(chat.user2SocketId);

          if (user1Ws && user1Ws.readyState === WebSocket.OPEN) {
            user1Ws.send(JSON.stringify({
              type: "matched",
              payload: {
                partnerId: chat.user2Id,
                partnerLanguage: chat.user2Preferences.language,
                videoEnabled: chat.user2Preferences.videoEnabled,
              },
            }));
          }

          if (user2Ws && user2Ws.readyState === WebSocket.OPEN) {
            user2Ws.send(JSON.stringify({
              type: "matched",
              payload: {
                partnerId: chat.user1Id,
                partnerLanguage: chat.user1Preferences.language,
                videoEnabled: chat.user1Preferences.videoEnabled,
              },
            }));
          }
        }
        break;
      }

      case "leave_queue": {
        const userId = socketToUserId.get(ws);
        if (userId) {
          matchingService.removeFromQueue(userId);
          console.log(`User ${userId} left queue`);
        }
        break;
      }

      case "message": {
        const result = matchingService.getChatBySocketId(socketId);
        if (!result) {
          console.log("No active chat for message");
          break;
        }

        const content = message.payload.content;
        console.log(`Message from ${result.userId} to ${result.partnerId}:`, content);

        // Moderate content
        const moderation = await openaiService.moderateContent(content);
        
        if (!moderation.isAppropriate) {
          console.log("Message blocked by moderation");
          // Notify sender that message was blocked
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: "moderation_flag",
              payload: { reason: "inappropriate_content" },
            }));
          }
          break;
        }

        // Detect language and translate if needed
        let translatedContent: string | undefined;
        
        try {
          const detectedLang = await openaiService.detectLanguage(content);
          const shouldTranslate = 
            (detectedLang === "nepali" || detectedLang === "english") &&
            content.length > 0;

          if (shouldTranslate) {
            const targetLang = detectedLang === "nepali" ? "english" : "nepali";
            translatedContent = await openaiService.translateText(
              content,
              detectedLang,
              targetLang
            );
            console.log(`Translated from ${detectedLang} to ${targetLang}:`, translatedContent);
          }
        } catch (error) {
          console.warn("[Translation] Failed, sending message without translation:", error instanceof Error ? error.message : error);
          // Continue without translation
        }

        // Send to partner
        const partnerSocketId = matchingService.getPartnerSocketId(socketId);
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);

          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify({
              type: "message",
              payload: {
                senderId: result.partnerId, // From partner's perspective
                content,
                translatedContent,
                type: message.payload.type || "text",
                timestamp: Date.now(),
              },
            }));
          }
        }
        break;
      }

      case "typing": {
        const partnerSocketId = matchingService.getPartnerSocketId(socketId);
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);

          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify({
              type: "typing",
              payload: {},
            }));
          }
        }
        break;
      }

      case "stop_typing": {
        const partnerSocketId = matchingService.getPartnerSocketId(socketId);
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);

          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify({
              type: "stop_typing",
              payload: {},
            }));
          }
        }
        break;
      }

      case "next": {
        const userId = socketToUserId.get(ws);
        if (!userId) break;

        console.log(`User ${userId} clicked next`);

        // Get partner before ending chat
        const partnerSocketId = matchingService.getPartnerSocketId(socketId);
        
        // End current chat
        matchingService.endChat(userId);

        // Notify partner
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);
          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify({
              type: "disconnect",
              payload: {},
            }));
          }
        }

        // Rejoin queue with user's preferences
        const preferences: UserPreferences = message.payload.preferences;
        if (!preferences) {
          console.error("No preferences provided for next");
          break;
        }

        const newUserId = matchingService.addToQueue(socketId, preferences);
        socketToUserId.set(ws, newUserId);
        console.log(`User ${newUserId} rejoined queue with preferences:`, preferences);

        // Try to find new match
        const chat = matchingService.tryMatch(newUserId);
        if (chat) {
          console.log(`New match found: ${chat.user1Id} <-> ${chat.user2Id}`);

          const user1Ws = idToSocket.get(chat.user1SocketId);
          const user2Ws = idToSocket.get(chat.user2SocketId);

          if (user1Ws && user1Ws.readyState === WebSocket.OPEN) {
            user1Ws.send(JSON.stringify({
              type: "matched",
              payload: {
                partnerId: chat.user2Id,
                partnerLanguage: chat.user2Preferences.language,
                videoEnabled: chat.user2Preferences.videoEnabled,
              },
            }));
          }

          if (user2Ws && user2Ws.readyState === WebSocket.OPEN) {
            user2Ws.send(JSON.stringify({
              type: "matched",
              payload: {
                partnerId: chat.user1Id,
                partnerLanguage: chat.user1Preferences.language,
                videoEnabled: chat.user1Preferences.videoEnabled,
              },
            }));
          }
        }
        break;
      }

      case "disconnect": {
        const userId = socketToUserId.get(ws);
        if (!userId) break;

        console.log(`User ${userId} disconnected`);

        // Get partner before ending chat
        const partnerSocketId = matchingService.getPartnerSocketId(socketId);

        // End chat
        matchingService.endChat(userId);

        // Notify partner
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);
          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify({
              type: "disconnect",
              payload: {},
            }));
          }
        }
        break;
      }

      case "report": {
        const report: ReportSubmission = message.payload;
        console.log("Report received:", report);
        // In production, store reports in database
        // For MVP, just log them
        break;
      }

      case "offer":
      case "answer":
      case "ice_candidate": {
        // WebRTC signaling - relay to partner
        const partnerSocketId = matchingService.getPartnerSocketId(socketId);
        if (partnerSocketId) {
          const partnerWs = idToSocket.get(partnerSocketId);

          if (partnerWs && partnerWs.readyState === WebSocket.OPEN) {
            partnerWs.send(JSON.stringify(message));
          }
        }
        break;
      }
    }
  }

  return httpServer;
}

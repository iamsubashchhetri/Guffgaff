import { useEffect, useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChatMessage } from "@/components/ChatMessage";
import { VideoChat } from "@/components/VideoChat";
import { ReportDialog } from "@/components/ReportDialog";
import { EmojiPicker } from "@/components/EmojiPicker";
import { TypingIndicator } from "@/components/TypingIndicator";
import { MatchingScreen } from "@/components/MatchingScreen";
import { PostChatScreen } from "@/components/PostChatScreen";
import { useWebSocket } from "@/hooks/use-websocket";
import { Send, SkipForward, PhoneOff, Flag, Smile, Video, VideoOff, Mic, MicOff } from "lucide-react";
import { getBilingualText } from "@/lib/translations";
import type { Message, Language, ChatSession, ConnectionStatus, WSMessage } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Chat() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [session, setSession] = useState<ChatSession | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("matching");
  const [messageInput, setMessageInput] = useState("");
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const inputRef = useRef<HTMLInputElement>(null);

  // Get preferences from URL
  const params = new URLSearchParams(window.location.search);
  const language = (params.get("lang") || "both") as Language;
  const videoRequested = params.get("video") === "true";

  // WebSocket connection
  const { send, isConnected } = useWebSocket({
    onMessage: handleWebSocketMessage,
  });

  useEffect(() => {
    if (isConnected) {
      // Join queue when connected
      send({
        type: "join_queue",
        payload: {
          language,
          videoEnabled: videoRequested,
        },
      });
      setVideoEnabled(videoRequested);
    }
  }, [isConnected, language, videoRequested, send]);

  function handleWebSocketMessage(message: WSMessage) {
    switch (message.type) {
      case "matched":
        setStatus("connected");
        setSession({
          partnerId: message.payload.partnerId,
          partnerLanguage: message.payload.partnerLanguage,
          messages: [],
          isTyping: false,
          videoEnabled: message.payload.videoEnabled,
        });
        toast({
          title: getBilingualText("connected", "both"),
          description: "You're now connected to a stranger",
        });
        break;

      case "message":
        if (session) {
          const newMessage: Message = {
            id: Date.now().toString(),
            senderId: message.payload.senderId,
            content: message.payload.content,
            type: message.payload.type || "text",
            timestamp: message.payload.timestamp || Date.now(),
            translatedContent: message.payload.translatedContent,
          };
          setSession({
            ...session,
            messages: [...session.messages, newMessage],
          });
        }
        break;

      case "typing":
        if (session) {
          setSession({ ...session, isTyping: true });
        }
        break;

      case "stop_typing":
        if (session) {
          setSession({ ...session, isTyping: false });
        }
        break;

      case "disconnect":
        handleDisconnect();
        break;

      case "moderation_flag":
        toast({
          variant: "destructive",
          title: "Message blocked",
          description: "Your message was flagged as inappropriate",
        });
        break;
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !session) return;

    const message: Message = {
      id: Date.now().toString(),
      senderId: "me",
      content: messageInput,
      type: "text",
      timestamp: Date.now(),
    };

    // Add message locally
    setSession({
      ...session,
      messages: [...session.messages, message],
    });

    // Send via WebSocket
    send({
      type: "message",
      payload: {
        content: messageInput,
        type: "text",
      },
    });

    setMessageInput("");
    send({ type: "stop_typing", payload: {} });
  };

  const handleInputChange = (value: string) => {
    setMessageInput(value);

    // Send typing indicator
    if (value.trim()) {
      send({ type: "typing", payload: {} });

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        send({ type: "stop_typing", payload: {} });
      }, 2000);
    } else {
      send({ type: "stop_typing", payload: {} });
    }
  };

  const handleNext = () => {
    send({ 
      type: "next", 
      payload: { 
        preferences: {
          language,
          videoEnabled: videoRequested,
        }
      } 
    });
    setStatus("matching");
    setSession(null);
  };

  const handleDisconnect = () => {
    send({ type: "disconnect", payload: {} });
    setStatus("disconnected");
  };

  const handleGoHome = () => {
    send({ type: "leave_queue", payload: {} });
    setLocation("/");
  };

  const handleNewChat = () => {
    send({
      type: "join_queue",
      payload: {
        language,
        videoEnabled: videoRequested,
      },
    });
    setStatus("matching");
    setSession(null);
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessageInput((prev) => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  // Show matching screen
  if (status === "matching") {
    return <MatchingScreen onCancel={handleGoHome} />;
  }

  // Show post-chat screen
  if (status === "disconnected") {
    return <PostChatScreen onNewChat={handleNewChat} onGoHome={handleGoHome} />;
  }

  // Main chat interface
  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-chart-4" data-testid="status-connected" />
            <span className="text-sm font-medium">
              {getBilingualText("connected", "both")}
            </span>
          </div>
          <Badge variant="secondary" data-testid="badge-stranger-id">
            {getBilingualText("stranger", "both")} #{session?.partnerId.slice(0, 6)}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowReportDialog(true)}
            data-testid="button-report"
          >
            <Flag className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDisconnect}
            data-testid="button-disconnect"
          >
            <PhoneOff className="h-4 w-4 mr-2" />
            {getBilingualText("disconnect", "both")}
          </Button>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Messages Panel */}
        <div className="flex-1 flex flex-col">
          {/* Video Chat (if enabled) */}
          {videoEnabled && session?.videoEnabled && (
            <div className="border-b">
              <VideoChat
                partnerId={session.partnerId}
                onToggleVideo={() => setCameraEnabled(!cameraEnabled)}
                onToggleAudio={() => setAudioEnabled(!audioEnabled)}
                cameraEnabled={cameraEnabled}
                audioEnabled={audioEnabled}
              />
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" data-testid="chat-messages">
            {session?.messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                isOwn={message.senderId === "me"}
              />
            ))}
            {session?.isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  ref={inputRef}
                  value={messageInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder={getBilingualText("typeMessage", "both")}
                  className="pr-10"
                  data-testid="input-message"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  data-testid="button-emoji"
                >
                  <Smile className="h-4 w-4" />
                </Button>
                {showEmojiPicker && (
                  <EmojiPicker
                    onSelect={handleEmojiSelect}
                    onClose={() => setShowEmojiPicker(false)}
                  />
                )}
              </div>
              <Button
                onClick={handleSendMessage}
                size="icon"
                disabled={!messageInput.trim()}
                data-testid="button-send"
              >
                <Send className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={handleNext}
                data-testid="button-next"
              >
                <SkipForward className="h-4 w-4 mr-2" />
                {getBilingualText("next", "both")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Report Dialog */}
      <ReportDialog
        open={showReportDialog}
        onClose={() => setShowReportDialog(false)}
        reportedUserId={session?.partnerId || ""}
        onSubmit={(report) => {
          send({ type: "report", payload: report });
          setShowReportDialog(false);
          toast({
            title: "Report submitted",
            description: "Thank you for helping keep our community safe",
          });
        }}
      />
    </div>
  );
}

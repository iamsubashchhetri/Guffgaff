import { cn } from "@/lib/utils";
import type { Message } from "@shared/schema";
import { Check } from "lucide-react";

interface ChatMessageProps {
  message: Message;
  isOwn: boolean;
}

export function ChatMessage({ message, isOwn }: ChatMessageProps) {
  const isSystem = message.type === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="px-3 py-1.5 rounded-full bg-muted text-xs text-muted-foreground">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex",
        isOwn ? "justify-end" : "justify-start"
      )}
      data-testid={`message-${isOwn ? "own" : "stranger"}`}
    >
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2.5 break-words",
          isOwn
            ? "bg-primary text-primary-foreground rounded-br-md"
            : "bg-muted text-foreground rounded-bl-md"
        )}
      >
        <p className="text-[15px] leading-relaxed">{message.content}</p>
        {message.translatedContent && (
          <p className="text-xs mt-1.5 opacity-80 italic border-t border-current/20 pt-1.5">
            {message.translatedContent}
          </p>
        )}
        <div
          className={cn(
            "flex items-center gap-1.5 mt-1 text-[11px]",
            isOwn ? "opacity-80" : "opacity-60"
          )}
        >
          <span>{new Date(message.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
          {message.isModerated && (
            <span className="flex items-center gap-0.5">
              <Check className="h-3 w-3" />
              Safe
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

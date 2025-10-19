import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

// Common emojis with Nepali cultural emphasis
const emojis = [
  "🙏", "😊", "😂", "❤️", "👍", "👏", "🎉", "🔥",
  "😍", "🤔", "😎", "😢", "😡", "🙌", "✨", "💯",
  "🇳🇵", "🌄", "🏔️", "🎊", "🎈", "🌸", "🌺", "🌻",
  "☕", "🍵", "🍜", "🍛", "🎂", "🍕", "🍔", "🍟",
  "⚽", "🏏", "🎮", "🎵", "🎸", "📱", "💻", "📷",
];

export function EmojiPicker({ onSelect, onClose }: EmojiPickerProps) {
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div className="absolute bottom-full left-0 mb-2 z-50" ref={pickerRef}>
      <Card className="w-80">
        <CardHeader className="py-3">
          <CardTitle className="text-sm">Pick an emoji</CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          <div className="grid grid-cols-8 gap-1" data-testid="emoji-picker">
            {emojis.map((emoji, index) => (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                className="h-10 w-10 p-0 text-xl hover-elevate"
                onClick={() => onSelect(emoji)}
                data-testid={`emoji-${emoji}`}
              >
                {emoji}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

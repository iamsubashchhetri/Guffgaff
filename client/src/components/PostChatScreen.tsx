import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Home } from "lucide-react";
import { getBilingualText } from "@/lib/translations";

interface PostChatScreenProps {
  onNewChat: () => void;
  onGoHome: () => void;
}

export function PostChatScreen({ onNewChat, onGoHome }: PostChatScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl">
            {getBilingualText("chatEnded", "both")}
          </CardTitle>
          <CardDescription className="text-base">
            The chat has ended. Start a new conversation?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            size="lg"
            className="w-full"
            onClick={onNewChat}
            data-testid="button-new-chat"
          >
            <MessageCircle className="h-5 w-5 mr-2" />
            {getBilingualText("newChat", "both")}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={onGoHome}
            data-testid="button-go-home"
          >
            <Home className="h-5 w-5 mr-2" />
            {getBilingualText("goHome", "both")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

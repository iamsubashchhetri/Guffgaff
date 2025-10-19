import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Settings2, Video, Users } from "lucide-react";
import { getBilingualText } from "@/lib/translations";
import type { Language } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const [, setLocation] = useLocation();
  const [language, setLanguage] = useState<Language>("both");
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Fetch analytics data
  const { data: analytics } = useQuery<{ activeUsers: number; usersInQueue: number; activeChats: number }>({
    queryKey: ["/api/analytics"],
    refetchInterval: 5000,
  });

  const handleStartChat = () => {
    setLocation(`/chat?lang=${language}&video=${videoEnabled}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
            <Users className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold">NepChat</h1>
            <p className="text-xs text-muted-foreground">अनियमित च्याट</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {analytics && (
            <Badge variant="secondary" className="gap-1.5" data-testid="badge-active-users">
              <div className="h-2 w-2 rounded-full bg-chart-4 animate-pulse" />
              <span className="text-xs">
                {analytics.activeUsers} {getBilingualText("activeUsers", "english")}
              </span>
            </Badge>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-2xl font-bold">
              {getBilingualText("startChat", "both")}
            </CardTitle>
            <CardDescription className="text-base">
              Connect with random strangers from Nepal and around the world
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Settings Toggle */}
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={() => setShowSettings(!showSettings)}
              data-testid="button-toggle-settings"
            >
              <Settings2 className="h-4 w-4" />
              {getBilingualText("settings", "both")}
            </Button>

            {/* Settings Panel */}
            {showSettings && (
              <div className="space-y-4 p-4 rounded-lg bg-muted/50 border">
                {/* Language Selection */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">
                    {getBilingualText("language", "both")}
                  </Label>
                  <RadioGroup value={language} onValueChange={(val) => setLanguage(val as Language)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nepali" id="nepali" data-testid="radio-nepali" />
                      <Label htmlFor="nepali" className="font-normal cursor-pointer">
                        🇳🇵 नेपाली (Nepali)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="english" id="english" data-testid="radio-english" />
                      <Label htmlFor="english" className="font-normal cursor-pointer">
                        🌍 English
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="both" id="both" data-testid="radio-both" />
                      <Label htmlFor="both" className="font-normal cursor-pointer">
                        🌏 दुवै / Both
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Video Toggle */}
                <div className="flex items-center justify-between p-3 rounded-md bg-background">
                  <div className="flex items-center gap-2">
                    <Video className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="video-toggle" className="font-normal cursor-pointer">
                      {getBilingualText("enableVideo", "both")}
                    </Label>
                  </div>
                  <Switch
                    id="video-toggle"
                    checked={videoEnabled}
                    onCheckedChange={setVideoEnabled}
                    data-testid="switch-video"
                  />
                </div>
              </div>
            )}

            {/* Start Button */}
            <Button
              size="lg"
              className="w-full h-14 text-base font-semibold"
              onClick={handleStartChat}
              data-testid="button-start-chat"
            >
              {getBilingualText("startChat", "both")}
            </Button>

            {/* Stats */}
            {analytics && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="text-center p-3 rounded-lg bg-muted/30">
                  <div className="text-2xl font-bold text-primary">{analytics.usersInQueue}</div>
                  <div className="text-xs text-muted-foreground">In Queue</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/30">
                  <div className="text-2xl font-bold text-primary">{analytics.activeChats}</div>
                  <div className="text-xs text-muted-foreground">Active Chats</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-muted-foreground border-t">
        <p>Stay safe online. Report inappropriate behavior.</p>
        <p className="mt-1">सुरक्षित रहनुहोस्। अनुचित व्यवहार रिपोर्ट गर्नुहोस्।</p>
      </footer>
    </div>
  );
}

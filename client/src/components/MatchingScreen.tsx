import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X } from "lucide-react";
import { getBilingualText } from "@/lib/translations";

interface MatchingScreenProps {
  onCancel: () => void;
}

export function MatchingScreen({ onCancel }: MatchingScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-10 w-10 text-primary animate-spin" data-testid="loader-matching" />
            </div>
          </div>
          <CardTitle className="text-2xl">
            {getBilingualText("searchingForPartner", "both")}
          </CardTitle>
          <CardDescription className="text-base">
            Finding someone for you to chat with...
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary w-full animate-pulse" />
            </div>
            <p className="text-xs text-center text-muted-foreground">
              This usually takes just a few seconds
            </p>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={onCancel}
            data-testid="button-cancel-matching"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

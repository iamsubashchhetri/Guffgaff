import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Video, VideoOff, Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoChatProps {
  partnerId: string;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  cameraEnabled: boolean;
  audioEnabled: boolean;
}

export function VideoChat({
  partnerId,
  onToggleVideo,
  onToggleAudio,
  cameraEnabled,
  audioEnabled,
}: VideoChatProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    // Initialize local video stream
    if (cameraEnabled) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: audioEnabled })
        .then((stream) => {
          setLocalStream(stream);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch((error) => {
          console.error("Error accessing camera:", error);
        });
    } else {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
        setLocalStream(null);
      }
    }

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraEnabled, audioEnabled]);

  useEffect(() => {
    if (localStream && audioEnabled) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = true;
      });
    } else if (localStream && !audioEnabled) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
    }
  }, [audioEnabled, localStream]);

  return (
    <div className="relative bg-black aspect-video w-full" data-testid="video-chat-container">
      {/* Remote Video (Partner) */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
        data-testid="video-remote"
      />

      {/* Local Video (Self) */}
      <div className="absolute bottom-4 right-4 w-32 h-24 rounded-lg overflow-hidden border-2 border-white shadow-lg">
        {cameraEnabled ? (
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100"
            data-testid="video-local"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <VideoOff className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Video Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        <Button
          size="icon"
          variant={cameraEnabled ? "secondary" : "destructive"}
          onClick={onToggleVideo}
          data-testid="button-toggle-video"
          className="rounded-full h-12 w-12"
        >
          {cameraEnabled ? (
            <Video className="h-5 w-5" />
          ) : (
            <VideoOff className="h-5 w-5" />
          )}
        </Button>
        <Button
          size="icon"
          variant={audioEnabled ? "secondary" : "destructive"}
          onClick={onToggleAudio}
          data-testid="button-toggle-audio"
          className="rounded-full h-12 w-12"
        >
          {audioEnabled ? (
            <Mic className="h-5 w-5" />
          ) : (
            <MicOff className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}

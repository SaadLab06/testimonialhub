"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Video, Square, RotateCcw, Camera, CameraOff } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface VideoRecorderProps {
  maxDuration: number; // seconds
  onRecorded: (blob: Blob, thumbnailUrl: string, duration: number) => void;
  onClear: () => void;
  className?: string;
}

type RecorderState = "idle" | "previewing" | "recording" | "recorded";

export function VideoRecorder({
  maxDuration,
  onRecorded,
  onClear,
  className,
}: VideoRecorderProps) {
  const [state, setState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const playbackRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
    }
    mediaRecorderRef.current = null;
    chunksRef.current = [];
  }, [recordedUrl]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  async function startCamera() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setState("previewing");
    } catch {
      setError("Could not access camera. Please check your permissions.");
    }
  }

  function startRecording() {
    if (!streamRef.current) return;

    chunksRef.current = [];
    setElapsed(0);

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "";

    const recorder = new MediaRecorder(streamRef.current, {
      ...(mimeType ? { mimeType } : {}),
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: mimeType || "video/webm",
      });
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);

      // Generate thumbnail from first frame
      const tempVideo = document.createElement("video");
      tempVideo.src = url;
      tempVideo.muted = true;
      tempVideo.playsInline = true;
      tempVideo.onloadeddata = () => {
        tempVideo.currentTime = 0.1;
      };
      tempVideo.onseeked = () => {
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = tempVideo.videoWidth;
          canvas.height = tempVideo.videoHeight;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(tempVideo, 0, 0);
            const thumbnailUrl = canvas.toDataURL("image/jpeg", 0.8);
            onRecorded(blob, thumbnailUrl, elapsed);
          }
        }
        tempVideo.remove();
      };

      // Stop camera stream
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;

      setState("recorded");
    };

    mediaRecorderRef.current = recorder;
    recorder.start(1000);
    setState("recording");

    // Start timer
    timerRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= maxDuration) {
          stopRecording();
        }
        return next;
      });
    }, 1000);
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  }

  function reRecord() {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setElapsed(0);
    chunksRef.current = [];
    onClear();
    startCamera();
  }

  function stopCamera() {
    cleanup();
    setState("idle");
    setElapsed(0);
    onClear();
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Hidden canvas for thumbnail generation */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera off state */}
      {state === "idle" && (
        <button
          type="button"
          onClick={startCamera}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface,#f5f5f3)] p-8 transition-colors hover:border-[var(--gold,#D4A853)] hover:bg-[var(--surface-hover,#efefed)]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--gold-muted,rgba(212,168,83,0.12))]">
            <Camera className="h-6 w-6 text-[var(--gold,#D4A853)]" />
          </div>
          <div className="text-center">
            <p className="font-medium text-[var(--text)]">
              Record a video testimonial
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Up to {formatDuration(maxDuration)} minutes
            </p>
          </div>
        </button>
      )}

      {/* Live preview / recording */}
      {(state === "previewing" || state === "recording") && (
        <div className="relative overflow-hidden rounded-xl bg-black">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="aspect-video w-full -scale-x-100 object-cover"
          />

          {/* Recording indicator */}
          {state === "recording" && (
            <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
              <span className="text-sm font-medium text-white tabular-nums">
                {formatDuration(elapsed)}
              </span>
              <span className="text-sm text-white/60">
                / {formatDuration(maxDuration)}
              </span>
            </div>
          )}

          {/* Progress bar */}
          {state === "recording" && (
            <div className="absolute bottom-0 left-0 h-1 w-full bg-black/30">
              <div
                className="h-full bg-red-500 transition-all duration-1000"
                style={{ width: `${(elapsed / maxDuration) * 100}%` }}
              />
            </div>
          )}

          {/* Controls overlay */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-3">
            {state === "previewing" && (
              <>
                <Button
                  type="button"
                  onClick={startRecording}
                  className="gap-2 rounded-full bg-red-500 px-5 text-white hover:bg-red-600"
                >
                  <Video className="h-4 w-4" />
                  Record
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={stopCamera}
                  className="rounded-full border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 hover:text-white"
                  size="icon"
                >
                  <CameraOff className="h-4 w-4" />
                </Button>
              </>
            )}
            {state === "recording" && (
              <Button
                type="button"
                onClick={stopRecording}
                className="gap-2 rounded-full bg-white px-5 text-black hover:bg-gray-100"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Playback */}
      {state === "recorded" && recordedUrl && (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-xl bg-black">
            <video
              ref={playbackRef}
              src={recordedUrl}
              controls
              playsInline
              className="aspect-video w-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--text-secondary)]">
              {formatDuration(elapsed)} recorded
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={reRecord}
              className="gap-1.5 border-[var(--border)] text-[var(--text-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Re-record
            </Button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-sm text-[var(--error,#EF4444)]">{error}</p>
      )}
    </div>
  );
}

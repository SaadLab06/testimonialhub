"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { StarRating } from "./StarRating";
import { VideoRecorder } from "./VideoRecorder";
import { cn } from "@/lib/utils";
import { Camera, Loader2, Upload, X } from "lucide-react";
import confetti from "canvas-confetti";
import type { Project } from "@/lib/types";

interface CollectionFormProps {
  project: Project;
  maxVideoDuration: number;
}

type FormStatus = "idle" | "submitting" | "success" | "error";

export function CollectionForm({
  project,
  maxVideoDuration,
}: CollectionFormProps) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [useVideo, setUseVideo] = useState(false);

  // Video state
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoThumbnail, setVideoThumbnail] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);

  // Avatar state
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Avatar must be under 5MB");
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function removeAvatar() {
    setAvatarFile(null);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(null);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  }

  function handleVideoRecorded(
    blob: Blob,
    thumbnailUrl: string,
    duration: number
  ) {
    setVideoBlob(blob);
    setVideoThumbnail(thumbnailUrl);
    setVideoDuration(duration);
  }

  function handleVideoClear() {
    setVideoBlob(null);
    setVideoThumbnail(null);
    setVideoDuration(0);
  }

  function fireConfetti() {
    const defaults = {
      spread: 360,
      ticks: 100,
      gravity: 0.8,
      decay: 0.94,
      startVelocity: 30,
      colors: ["#D4A853", "#E8BC5E", "#FBBF24", "#F59E0B", "#D97706"],
    };

    confetti({ ...defaults, particleCount: 50, origin: { x: 0.3, y: 0.6 } });
    confetti({ ...defaults, particleCount: 50, origin: { x: 0.7, y: 0.6 } });

    setTimeout(() => {
      confetti({
        ...defaults,
        particleCount: 30,
        origin: { x: 0.5, y: 0.5 },
        startVelocity: 20,
      });
    }, 200);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    // Client-side validation
    if (!name.trim()) {
      setErrorMessage("Please enter your name");
      return;
    }
    if (!useVideo && !content.trim()) {
      setErrorMessage("Please write your testimonial");
      return;
    }
    if (useVideo && !videoBlob) {
      setErrorMessage("Please record a video testimonial");
      return;
    }

    setStatus("submitting");

    try {
      // Upload avatar if present
      let avatarUrl: string | null = null;
      if (avatarFile) {
        const formData = new FormData();
        formData.append("file", avatarFile);
        formData.append("project_id", project.id);

        const uploadRes = await fetch("/api/upload/avatar", {
          method: "POST",
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          avatarUrl = uploadData.url;
        }
      }

      // Upload video if present
      let videoUrl: string | null = null;
      let videoThumbUrl: string | null = null;
      if (useVideo && videoBlob) {
        const formData = new FormData();
        formData.append("file", videoBlob, "testimonial.webm");
        formData.append("project_id", project.id);
        if (videoThumbnail) {
          formData.append("thumbnail", videoThumbnail);
        }

        const uploadRes = await fetch("/api/upload/video", {
          method: "POST",
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          videoUrl = uploadData.videoUrl;
          videoThumbUrl = uploadData.thumbnailUrl;
        }
      }

      // Submit testimonial
      const res = await fetch("/api/testimonials/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: project.id,
          submitter_name: name.trim(),
          submitter_email: email.trim() || undefined,
          submitter_title: title.trim() || undefined,
          submitter_company: company.trim() || undefined,
          submitter_avatar_url: avatarUrl,
          rating: rating || undefined,
          content: content.trim() || undefined,
          type: useVideo ? "video" : "text",
          video_url: videoUrl,
          video_thumbnail_url: videoThumbUrl,
          video_duration: videoDuration || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit testimonial");
      }

      setStatus("success");
      fireConfetti();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  // Success state
  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--gold-muted,rgba(212,168,83,0.12))]">
          <svg
            className="h-8 w-8 text-[var(--gold,#D4A853)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[var(--text)]">
            Thank you!
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">
            {project.thank_you_message ||
              "Your testimonial has been submitted successfully. We really appreciate your feedback!"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Custom project questions */}
      {project.questions && project.questions.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface,#ffffff)] p-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Questions to consider
          </h3>
          <ul className="space-y-2">
            {project.questions.map((q, i) => (
              <li key={i} className="flex gap-2 text-sm text-[var(--text)]">
                <span className="text-[var(--gold,#D4A853)]">{i + 1}.</span>
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Star Rating */}
      <div className="space-y-2">
        <Label className="text-[var(--text)]">
          How would you rate your experience?
        </Label>
        <StarRating value={rating} onChange={setRating} size="lg" />
      </div>

      {/* Text / Video toggle */}
      <div className="flex items-center gap-3">
        <Switch
          checked={useVideo}
          onCheckedChange={setUseVideo}
          id="video-toggle"
        />
        <Label
          htmlFor="video-toggle"
          className="cursor-pointer text-sm text-[var(--text-secondary)]"
        >
          Record a video instead
        </Label>
      </div>

      {/* Testimonial content */}
      {useVideo ? (
        <VideoRecorder
          maxDuration={maxVideoDuration}
          onRecorded={handleVideoRecorded}
          onClear={handleVideoClear}
        />
      ) : (
        <div className="space-y-2">
          <Label htmlFor="content" className="text-[var(--text)]">
            Your testimonial <span className="text-[var(--error)]">*</span>
          </Label>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What did you love about working with us? How did we help you?"
            rows={5}
            maxLength={5000}
            className="resize-none border-[var(--border)] bg-[var(--surface,#ffffff)] text-[var(--text)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--gold,#D4A853)] focus:ring-[var(--gold,#D4A853)]"
          />
          <p className="text-right text-xs text-[var(--text-tertiary)]">
            {content.length}/5000
          </p>
        </div>
      )}

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-[var(--text)]">
          Your name <span className="text-[var(--error)]">*</span>
        </Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Jane Smith"
          required
          className="border-[var(--border)] bg-[var(--surface,#ffffff)] text-[var(--text)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--gold,#D4A853)] focus:ring-[var(--gold,#D4A853)]"
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-[var(--text)]">
          Email address{" "}
          <span className="text-[var(--text-tertiary)]">(optional)</span>
        </Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="jane@company.com"
          className="border-[var(--border)] bg-[var(--surface,#ffffff)] text-[var(--text)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--gold,#D4A853)] focus:ring-[var(--gold,#D4A853)]"
        />
      </div>

      {/* Title & Company in a row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-[var(--text)]">
            Job title{" "}
            <span className="text-[var(--text-tertiary)]">(optional)</span>
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Product Manager"
            className="border-[var(--border)] bg-[var(--surface,#ffffff)] text-[var(--text)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--gold,#D4A853)] focus:ring-[var(--gold,#D4A853)]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company" className="text-[var(--text)]">
            Company{" "}
            <span className="text-[var(--text-tertiary)]">(optional)</span>
          </Label>
          <Input
            id="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Inc."
            className="border-[var(--border)] bg-[var(--surface,#ffffff)] text-[var(--text)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--gold,#D4A853)] focus:ring-[var(--gold,#D4A853)]"
          />
        </div>
      </div>

      {/* Avatar upload */}
      <div className="space-y-2">
        <Label className="text-[var(--text)]">
          Photo{" "}
          <span className="text-[var(--text-tertiary)]">(optional)</span>
        </Label>
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarChange}
          className="hidden"
        />
        {avatarPreview ? (
          <div className="flex items-center gap-3">
            <img
              src={avatarPreview}
              alt="Avatar preview"
              className="h-12 w-12 rounded-full object-cover ring-2 ring-[var(--border)]"
            />
            <button
              type="button"
              onClick={removeAvatar}
              className="flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--error)]"
            >
              <X className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-dashed border-[var(--border)] px-4 py-2.5 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--gold,#D4A853)] hover:text-[var(--text)]"
          >
            <Upload className="h-4 w-4" />
            Upload a photo
          </button>
        )}
      </div>

      {/* Error message */}
      {errorMessage && (
        <p className="text-sm text-[var(--error,#EF4444)]">{errorMessage}</p>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={status === "submitting"}
        className="w-full bg-[var(--gold,#D4A853)] py-3 text-base font-semibold text-[#0A0A0B] transition-all hover:bg-[var(--gold-hover,#E8BC5E)] disabled:opacity-50"
      >
        {status === "submitting" ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </span>
        ) : (
          "Submit Testimonial"
        )}
      </Button>
    </form>
  );
}

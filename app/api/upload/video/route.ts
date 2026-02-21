import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const projectId = formData.get("project_id") as string | null;
    const thumbnailDataUrl = formData.get("thumbnail") as string | null;

    if (!file || !projectId) {
      return NextResponse.json(
        { error: "File and project_id are required" },
        { status: 400 }
      );
    }

    // Validate file size (100MB max for video)
    if (file.size > 100 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Video must be under 100MB" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const videoId = crypto.randomUUID();

    // Upload video
    const videoFileName = `${projectId}/${videoId}.webm`;
    const videoBuffer = Buffer.from(await file.arrayBuffer());

    const { error: videoError } = await supabase.storage
      .from("testimonial-videos")
      .upload(videoFileName, videoBuffer, {
        contentType: file.type || "video/webm",
        upsert: false,
      });

    if (videoError) {
      console.error("Video upload error:", videoError);
      return NextResponse.json(
        { error: "Failed to upload video" },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl: videoUrl },
    } = supabase.storage
      .from("testimonial-videos")
      .getPublicUrl(videoFileName);

    // Upload thumbnail if provided
    let thumbnailUrl: string | null = null;
    if (thumbnailDataUrl) {
      try {
        // Convert data URL to buffer
        const base64 = thumbnailDataUrl.split(",")[1];
        if (base64) {
          const thumbBuffer = Buffer.from(base64, "base64");
          const thumbFileName = `${projectId}/${videoId}-thumb.jpg`;

          const { error: thumbError } = await supabase.storage
            .from("testimonial-videos")
            .upload(thumbFileName, thumbBuffer, {
              contentType: "image/jpeg",
              upsert: false,
            });

          if (!thumbError) {
            const {
              data: { publicUrl },
            } = supabase.storage
              .from("testimonial-videos")
              .getPublicUrl(thumbFileName);
            thumbnailUrl = publicUrl;
          }
        }
      } catch {
        // Thumbnail upload failed, continue without it
      }
    }

    return NextResponse.json({ videoUrl, thumbnailUrl });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

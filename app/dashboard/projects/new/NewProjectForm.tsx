"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify } from "@/lib/utils";
import { createProject } from "../actions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export function NewProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const slug = slugify(name);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsPending(true);
    try {
      await createProject(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsPending(false);
    }
  }

  return (
    <div>
      <Link
        href="/dashboard/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <form action={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Project Name</Label>
          <Input
            id="name"
            name="name"
            placeholder="My Awesome Product"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />
          {slug && (
            <p className="text-xs text-muted-foreground">
              Slug: <span className="font-mono text-foreground">{slug}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="website_url">Website URL (optional)</Label>
          <Input
            id="website_url"
            name="website_url"
            type="url"
            placeholder="https://example.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="primary_color">Brand Color</Label>
          <div className="flex items-center gap-3">
            <Input
              id="primary_color"
              name="primary_color"
              type="color"
              defaultValue="#D4A853"
              className="h-10 w-14 cursor-pointer p-1"
            />
            <span className="text-sm text-muted-foreground">
              Used for your collection form and widgets
            </span>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Project
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

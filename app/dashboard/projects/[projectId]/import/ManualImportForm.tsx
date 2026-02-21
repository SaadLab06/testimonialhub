"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/forms/StarRating";
import { importManualTestimonial } from "./actions";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";

interface ManualImportFormProps {
  projectId: string;
}

export function ManualImportForm({ projectId }: ManualImportFormProps) {
  const [isPending, startTransition] = useTransition();
  const [rating, setRating] = useState(0);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("rating", String(rating));

    startTransition(async () => {
      try {
        const result = await importManualTestimonial(projectId, formData);
        if (result?.success) {
          toast.success("Testimonial imported successfully");
          form.reset();
          setRating(0);
          router.refresh();
        } else {
          toast.error(result?.error || "Failed to import testimonial");
        }
      } catch {
        toast.error("Something went wrong");
      }
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="submitter_name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="submitter_name"
              name="submitter_name"
              placeholder="John Doe"
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="submitter_email">Email</Label>
            <Input
              id="submitter_email"
              name="submitter_email"
              type="email"
              placeholder="john@example.com"
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="submitter_title">Title</Label>
            <Input
              id="submitter_title"
              name="submitter_title"
              placeholder="CEO"
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="submitter_company">Company</Label>
            <Input
              id="submitter_company"
              name="submitter_company"
              placeholder="Acme Inc."
              disabled={isPending}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Rating</Label>
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">
            Content <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="content"
            name="content"
            placeholder="Write the testimonial content here..."
            rows={4}
            required
            disabled={isPending}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="source_url">Source URL</Label>
            <Input
              id="source_url"
              name="source_url"
              type="url"
              placeholder="https://twitter.com/..."
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="source_date">Source Date</Label>
            <Input
              id="source_date"
              name="source_date"
              type="date"
              disabled={isPending}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            name="tags"
            placeholder="product, support, pricing (comma-separated)"
            disabled={isPending}
          />
          <p className="text-xs text-muted-foreground">
            Separate multiple tags with commas
          </p>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isPending}
            className="bg-primary text-primary-foreground hover:opacity-90"
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            Import Testimonial
          </Button>
        </div>
      </form>
    </div>
  );
}

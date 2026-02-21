"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  updateProject,
  deleteProject,
  updateProjectQuestions,
} from "../../actions";
import type { Project } from "@/lib/types";
import { Loader2, Plus, Trash2, X } from "lucide-react";

interface ProjectSettingsFormProps {
  project: Project;
}

export function ProjectSettingsForm({ project }: ProjectSettingsFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [questions, setQuestions] = useState<string[]>(
    project.questions ?? []
  );
  const [newQuestion, setNewQuestion] = useState("");
  const [questionsUpdating, setQuestionsUpdating] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSuccess(false);
    setIsPending(true);
    try {
      await updateProject(project.id, formData);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsPending(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteProject(project.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project");
      setIsDeleting(false);
    }
  }

  async function handleAddQuestion() {
    if (!newQuestion.trim()) return;
    const updated = [...questions, newQuestion.trim()];
    setQuestions(updated);
    setNewQuestion("");
    setQuestionsUpdating(true);
    try {
      await updateProjectQuestions(project.id, updated);
    } catch (err) {
      setQuestions(questions);
      setError(
        err instanceof Error ? err.message : "Failed to update questions"
      );
    } finally {
      setQuestionsUpdating(false);
    }
  }

  async function handleRemoveQuestion(index: number) {
    const updated = questions.filter((_, i) => i !== index);
    setQuestions(updated);
    setQuestionsUpdating(true);
    try {
      await updateProjectQuestions(project.id, updated);
    } catch (err) {
      setQuestions(questions);
      setError(
        err instanceof Error ? err.message : "Failed to update questions"
      );
    } finally {
      setQuestionsUpdating(false);
    }
  }

  return (
    <>
      {/* General Settings */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          General Settings
        </h2>
        <form action={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4 text-sm text-green-500">
              Project settings updated successfully.
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              name="name"
              defaultValue={project.name}
              required
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="website_url">Website URL</Label>
            <Input
              id="website_url"
              name="website_url"
              type="url"
              defaultValue={project.website_url ?? ""}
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
                defaultValue={project.primary_color}
                className="h-10 w-14 cursor-pointer p-1"
              />
              <span className="text-sm text-muted-foreground">
                Used for your collection form and widgets
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="thank_you_message">Thank You Message</Label>
            <Textarea
              id="thank_you_message"
              name="thank_you_message"
              defaultValue={project.thank_you_message}
              placeholder="Thank you for your testimonial! We really appreciate your feedback."
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Shown to users after they submit a testimonial.
            </p>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </form>
      </div>

      <Separator />

      {/* Questions */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Collection Questions
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          These questions will be shown on your testimonial collection form.
        </p>

        <div className="space-y-3">
          {questions.map((question, index) => (
            <div
              key={index}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3"
            >
              <span className="flex-1 text-sm text-foreground">{question}</span>
              <button
                type="button"
                onClick={() => handleRemoveQuestion(index)}
                disabled={questionsUpdating}
                className="text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="flex gap-2">
            <Input
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Add a new question..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddQuestion();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleAddQuestion}
              disabled={questionsUpdating || !newQuestion.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      {/* Danger Zone */}
      <div>
        <h2 className="text-lg font-semibold text-destructive mb-4">
          Danger Zone
        </h2>
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
          <h3 className="text-sm font-medium text-foreground">
            Delete Project
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Permanently delete this project and all its testimonials, widgets,
            and data. This action cannot be undone.
          </p>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" size="sm" className="mt-4">
                <Trash2 className="h-4 w-4" />
                Delete Project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Project</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete &ldquo;{project.name}&rdquo;?
                  This will permanently remove all testimonials, widgets, and
                  data associated with this project.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Yes, Delete Project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}

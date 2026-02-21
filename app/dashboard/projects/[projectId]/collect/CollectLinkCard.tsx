"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, ExternalLink } from "lucide-react";

interface CollectLinkCardProps {
  collectUrl: string;
  projectName: string;
}

export function CollectLinkCard({
  collectUrl,
  projectName,
}: CollectLinkCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(collectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-accent p-6">
      <h3 className="font-semibold text-foreground">Your Collection Link</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Share this link with your customers to collect testimonials for{" "}
        {projectName}.
      </p>
      <div className="mt-4 flex gap-2">
        <Input
          readOnly
          value={collectUrl}
          className="font-mono text-sm bg-background"
        />
        <Button variant="outline" size="icon" onClick={handleCopy}>
          {copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
        <Button variant="outline" size="icon" asChild>
          <a href={collectUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </div>
  );
}

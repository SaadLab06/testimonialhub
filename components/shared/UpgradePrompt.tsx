import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface UpgradePromptProps {
  message?: string;
}

export function UpgradePrompt({
  message = "You've reached your plan limit. Upgrade to create more projects and unlock premium features.",
}: UpgradePromptProps) {
  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-foreground">
            Upgrade Your Plan
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{message}</p>
          <Button asChild className="mt-4" size="sm">
            <Link href="/dashboard/billing">Upgrade Plan</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

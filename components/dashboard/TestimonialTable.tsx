"use client";

import { useState } from "react";
import type { Testimonial, TestimonialStatus } from "@/lib/types";
import { cn, formatRelativeDate, getInitials, truncate } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StarRating } from "@/components/forms/StarRating";
import {
  MoreVertical,
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
} from "lucide-react";

interface TestimonialTableProps {
  testimonials: Testimonial[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onStatusChange: (id: string, status: TestimonialStatus) => void;
  onToggleFeatured: (id: string) => void;
  onDelete: (id: string) => void;
  onBulkAction: (action: string, ids: string[]) => void;
  onClick: (testimonial: Testimonial) => void;
}

const statusConfig: Record<
  TestimonialStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  approved: {
    label: "Approved",
    className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  archived: {
    label: "Archived",
    className: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  },
};

const sourceLabels: Record<string, string> = {
  form: "Form",
  import_twitter: "Twitter",
  import_linkedin: "LinkedIn",
  import_google: "Google",
  import_manual: "Manual",
  import_csv: "CSV",
};

const typeLabels: Record<string, string> = {
  text: "Text",
  video: "Video",
  imported: "Imported",
};

export function TestimonialTable({
  testimonials,
  selectedIds,
  onSelectionChange,
  onStatusChange,
  onToggleFeatured,
  onDelete,
  onBulkAction,
  onClick,
}: TestimonialTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const allSelected =
    testimonials.length > 0 && selectedIds.length === testimonials.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  function handleSelectAll() {
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(testimonials.map((t) => t.id));
    }
  }

  function handleSelectRow(id: string) {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((sid) => sid !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  }

  return (
    <div>
      {selectedIds.length > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-border bg-card p-3">
          <span className="text-sm text-muted-foreground">
            {selectedIds.length} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
              onClick={() => onBulkAction("approve", selectedIds)}
            >
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Approve All
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs border-red-500/30 text-red-500 hover:bg-red-500/10"
              onClick={() => onBulkAction("reject", selectedIds)}
            >
              <XCircle className="h-3 w-3 mr-1" />
              Reject All
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs border-red-500/30 text-red-500 hover:bg-red-500/10"
              onClick={() => onBulkAction("delete", selectedIds)}
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-border accent-[var(--gold)] cursor-pointer"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {testimonials.map((testimonial) => {
              const status = statusConfig[testimonial.status];
              return (
                <TableRow
                  key={testimonial.id}
                  className="cursor-pointer hover:bg-[var(--surface-hover)] transition-all duration-150"
                  onClick={() => onClick(testimonial)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(testimonial.id)}
                      onChange={() => handleSelectRow(testimonial.id)}
                      className="h-4 w-4 rounded border-border accent-[var(--gold)] cursor-pointer"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-8 w-8 shrink-0">
                        {testimonial.submitter_avatar_url && (
                          <AvatarImage
                            src={testimonial.submitter_avatar_url}
                            alt={testimonial.submitter_name}
                          />
                        )}
                        <AvatarFallback className="bg-[var(--surface)] text-[10px]">
                          {getInitials(testimonial.submitter_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate max-w-[140px]">
                          {testimonial.submitter_name}
                        </p>
                        {testimonial.submitter_company && (
                          <p className="text-[11px] text-muted-foreground truncate max-w-[140px]">
                            {testimonial.submitter_company}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {testimonial.content
                        ? truncate(testimonial.content, 60)
                        : testimonial.type === "video"
                        ? "Video testimonial"
                        : "—"}
                    </p>
                  </TableCell>
                  <TableCell>
                    {testimonial.rating !== null && testimonial.rating > 0 ? (
                      <StarRating
                        value={testimonial.rating}
                        readOnly
                        size="sm"
                      />
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn("text-[10px]", status.className)}
                    >
                      {status.label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      {typeLabels[testimonial.type] || testimonial.type}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      {sourceLabels[testimonial.source] || testimonial.source}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatRelativeDate(testimonial.created_at)}
                    </span>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu
                      onOpenChange={(open) => {
                        if (!open) setConfirmDeleteId(null);
                      }}
                    >
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {testimonial.status !== "approved" && (
                          <DropdownMenuItem
                            onClick={() =>
                              onStatusChange(testimonial.id, "approved")
                            }
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                            Approve
                          </DropdownMenuItem>
                        )}
                        {testimonial.status !== "rejected" && (
                          <DropdownMenuItem
                            onClick={() =>
                              onStatusChange(testimonial.id, "rejected")
                            }
                          >
                            <XCircle className="h-4 w-4 mr-2 text-red-500" />
                            Reject
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => onToggleFeatured(testimonial.id)}
                        >
                          <Star className="h-4 w-4 mr-2 text-[var(--gold)]" />
                          {testimonial.is_featured ? "Unfeature" : "Feature"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {confirmDeleteId === testimonial.id ? (
                          <DropdownMenuItem
                            className="text-red-500 focus:text-red-500"
                            onClick={() => {
                              onDelete(testimonial.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Confirm Delete
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            className="text-red-500 focus:text-red-500"
                            onClick={(e) => {
                              e.preventDefault();
                              setConfirmDeleteId(testimonial.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

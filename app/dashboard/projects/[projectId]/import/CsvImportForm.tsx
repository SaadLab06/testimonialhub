"use client";

import { useState, useRef, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { importCsvTestimonials } from "./actions";
import { toast } from "sonner";
import { FileSpreadsheet, Upload, Loader2, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CsvImportFormProps {
  projectId: string;
}

interface CsvRow {
  name: string;
  email?: string;
  title?: string;
  company?: string;
  rating?: number;
  content: string;
  source_url?: string;
  tags?: string;
}

interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

const EXPECTED_HEADERS = [
  "name",
  "email",
  "title",
  "company",
  "rating",
  "content",
  "source_url",
  "tags",
];

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        fields.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseCsv(text: string): { headers: string[]; rows: CsvRow[] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { headers: [], rows: [] };

  const rawHeaders = parseCsvLine(lines[0]);
  const headers = rawHeaders.map((h) =>
    h.toLowerCase().replace(/[^a-z0-9_]/g, "_")
  );

  const nameIdx = headers.findIndex(
    (h) => h === "name" || h === "submitter_name" || h === "author"
  );
  const emailIdx = headers.findIndex(
    (h) => h === "email" || h === "submitter_email"
  );
  const titleIdx = headers.findIndex(
    (h) => h === "title" || h === "submitter_title" || h === "job_title" || h === "position"
  );
  const companyIdx = headers.findIndex(
    (h) => h === "company" || h === "submitter_company" || h === "organization"
  );
  const ratingIdx = headers.findIndex(
    (h) => h === "rating" || h === "stars" || h === "score"
  );
  const contentIdx = headers.findIndex(
    (h) =>
      h === "content" ||
      h === "testimonial" ||
      h === "text" ||
      h === "review" ||
      h === "message" ||
      h === "body"
  );
  const sourceUrlIdx = headers.findIndex(
    (h) => h === "source_url" || h === "url" || h === "link"
  );
  const tagsIdx = headers.findIndex(
    (h) => h === "tags" || h === "categories" || h === "labels"
  );

  const rows: CsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const fields = parseCsvLine(lines[i]);

    const name = nameIdx >= 0 ? fields[nameIdx] : "";
    const content = contentIdx >= 0 ? fields[contentIdx] : "";

    if (!name || !content) continue;

    const ratingStr = ratingIdx >= 0 ? fields[ratingIdx] : "";
    const ratingNum = ratingStr ? Number(ratingStr) : undefined;

    rows.push({
      name,
      email: emailIdx >= 0 ? fields[emailIdx] || undefined : undefined,
      title: titleIdx >= 0 ? fields[titleIdx] || undefined : undefined,
      company: companyIdx >= 0 ? fields[companyIdx] || undefined : undefined,
      rating:
        ratingNum !== undefined && !isNaN(ratingNum) && ratingNum >= 0 && ratingNum <= 5
          ? ratingNum
          : undefined,
      content,
      source_url:
        sourceUrlIdx >= 0 ? fields[sourceUrlIdx] || undefined : undefined,
      tags: tagsIdx >= 0 ? fields[tagsIdx] || undefined : undefined,
    });
  }

  return { headers: rawHeaders, rows };
}

export function CsvImportForm({ projectId }: CsvImportFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [parsedRows, setParsedRows] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file");
      return;
    }

    setImportResult(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const { headers: h, rows } = parseCsv(text);
      setHeaders(h);
      setParsedRows(rows);

      if (rows.length === 0) {
        toast.error(
          "No valid rows found. Ensure your CSV has 'name' and 'content' columns."
        );
      }
    };
    reader.readAsText(file);
  }, []);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleImport() {
    startTransition(async () => {
      try {
        const result = await importCsvTestimonials(projectId, parsedRows);
        setImportResult(result);
        if (result.imported > 0) {
          toast.success(`Successfully imported ${result.imported} testimonials`);
          router.refresh();
        }
        if (result.skipped > 0) {
          toast.warning(`${result.skipped} rows were skipped`);
        }
      } catch {
        toast.error("Failed to import testimonials");
      }
    });
  }

  function handleReset() {
    setParsedRows([]);
    setHeaders([]);
    setFileName(null);
    setImportResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  if (importResult) {
    return (
      <div className="rounded-xl border border-border bg-card p-8">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            Import Complete
          </h3>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-2">
              <span className="text-sm text-muted-foreground">Imported</span>
              <Badge
                variant="secondary"
                className="bg-[var(--chart-2)]/15 text-[var(--chart-2)]"
              >
                {importResult.imported}
              </Badge>
            </div>
            {importResult.skipped > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-2">
                <span className="text-sm text-muted-foreground">Skipped</span>
                <Badge
                  variant="secondary"
                  className="bg-destructive/15 text-destructive"
                >
                  {importResult.skipped}
                </Badge>
              </div>
            )}
          </div>
          {importResult.errors.length > 0 && (
            <div className="mt-4 rounded-lg bg-destructive/10 p-3 text-left">
              <p className="mb-1 text-xs font-medium text-destructive">
                Errors:
              </p>
              <ul className="space-y-1 text-xs text-destructive/80">
                {importResult.errors.slice(0, 5).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
                {importResult.errors.length > 5 && (
                  <li>...and {importResult.errors.length - 5} more</li>
                )}
              </ul>
            </div>
          )}
          <Button onClick={handleReset} className="mt-6" variant="outline">
            Import Another File
          </Button>
        </div>
      </div>
    );
  }

  if (parsedRows.length > 0) {
    const previewRows = parsedRows.slice(0, 5);
    const displayHeaders = headers.length > 0 ? headers : EXPECTED_HEADERS;

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-foreground">
                Preview: {fileName}
              </h3>
              <p className="text-xs text-muted-foreground">
                {parsedRows.length} row{parsedRows.length !== 1 ? "s" : ""}{" "}
                detected
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="text-muted-foreground"
            >
              <X className="mr-1 h-4 w-4" />
              Clear
            </Button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-xs">#</TableHead>
                  <TableHead className="text-xs">Name</TableHead>
                  <TableHead className="text-xs">Content</TableHead>
                  <TableHead className="text-xs">Rating</TableHead>
                  <TableHead className="text-xs">Email</TableHead>
                  <TableHead className="text-xs">Company</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewRows.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-xs text-muted-foreground">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {row.name}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs">
                      {row.content}
                    </TableCell>
                    <TableCell className="text-xs">
                      {row.rating ?? "-"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {row.email ?? "-"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {row.company ?? "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {parsedRows.length > 5 && (
            <p className="mt-2 text-xs text-muted-foreground">
              Showing first 5 of {parsedRows.length} rows
            </p>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            onClick={handleImport}
            disabled={isPending}
            className="bg-primary text-primary-foreground hover:opacity-90"
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Import {parsedRows.length} Testimonial
            {parsedRows.length !== 1 ? "s" : ""}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "rounded-xl border-2 border-dashed border-border p-12 text-center transition-colors cursor-pointer",
          isDragging && "border-primary/50 bg-accent/30"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="mx-auto flex max-w-sm flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-muted">
            <FileSpreadsheet className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">
            Drop CSV file here or click to browse
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Supports .csv files with headers
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-card p-4">
        <h4 className="mb-2 text-xs font-medium text-foreground">
          Expected CSV Format
        </h4>
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                {EXPECTED_HEADERS.map((h) => (
                  <TableHead key={h} className="text-xs whitespace-nowrap">
                    {h}
                    {(h === "name" || h === "content") && (
                      <span className="text-destructive ml-0.5">*</span>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="text-xs text-muted-foreground">
                  John Doe
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  john@example.com
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  CEO
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  Acme Inc.
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  5
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  Great product!
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  https://...
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  product, ux
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Fields marked with * are required. Column headers are
          auto-detected and support common aliases.
        </p>
      </div>
    </div>
  );
}

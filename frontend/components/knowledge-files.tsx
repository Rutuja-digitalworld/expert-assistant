"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch, ApiError } from "@/lib/api";
import type { UploadedDocument } from "@/types/workspace";

export function KnowledgeFiles() {
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiFetch<UploadedDocument[]>("/api/documents")
      .then(setDocuments)
      .catch((err: unknown) => {
        setError(
          err instanceof ApiError && err.status === 401
            ? "Sign in to manage knowledge files."
            : err instanceof Error
              ? err.message
              : "Could not load knowledge files."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  async function upload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file || uploading) return;

    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const created = await apiFetch<UploadedDocument>("/api/documents", {
        method: "POST",
        body: form,
      });
      setDocuments((current) => [created, ...current]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function removeDocument(id: string) {
    setError(null);
    try {
      await apiFetch<void>(`/api/documents/${id}`, { method: "DELETE" });
      setDocuments((current) => current.filter((document) => document.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete document.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Knowledge Files</CardTitle>
        <p className="text-sm text-slate-500">
          Upload and manage files for your workspace.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          type="file"
          aria-label="Upload a knowledge file"
          disabled={uploading}
          onChange={(event) => void upload(event.target.files)}
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white disabled:opacity-50"
        />
        {uploading && (
          <p role="status" className="text-sm text-slate-500">
            Uploading file...
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}{" "}
            {error === "Sign in to manage knowledge files." && (
              <Link href="/auth" className="font-semibold underline">
                Sign in
              </Link>
            )}
          </p>
        )}
        <div className="space-y-2">
          {loading ? (
            <p className="text-sm text-slate-500">Loading files...</p>
          ) : documents.length === 0 ? (
            <p className="text-sm text-slate-500">No files uploaded yet.</p>
          ) : (
            documents.map((document) => (
              <div
                key={document.id}
                className="flex items-center justify-between gap-2 rounded-lg border p-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{document.filename}</p>
                  <p className="text-xs text-slate-500">
                    {(document.size_bytes / 1024).toFixed(1)} KB · {document.status}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${document.filename}`}
                  onClick={() => void removeDocument(document.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

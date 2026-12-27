"use client";

import React, { useMemo, useRef, useState } from "react";
import { CheckCircle2, Loader2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

export function FileUploader({
  bucket,
  label,
  accept = "image/png,image/jpeg,image/webp",
  maxSizeMb = 5,
  onUploaded,
}: {
  bucket: "avatars" | "deliverables";
  label: string;
  accept?: string;
  maxSizeMb?: number;
  onUploaded?: (url: string) => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > maxSizeMb * 1024 * 1024) {
      toast(`File exceeds ${maxSizeMb} MB limit.`, "error");
      return;
    }

    if (!supabase || !user) {
      setUploadedName(file.name);
      onUploaded?.(`https://kinora.app/preview/${encodeURIComponent(file.name)}`);
      toast(`Preview attached "${file.name}" (sign in to upload to Supabase Storage).`, "info");
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "bin";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
      if (error) throw error;

      let fileUrl = path;
      if (bucket === "avatars") {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        fileUrl = data.publicUrl;
      } else {
        const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60 * 24 * 7);
        if (data?.signedUrl) fileUrl = data.signedUrl;
      }

      setUploadedName(file.name);
      onUploaded?.(fileUrl);
      toast(`Uploaded "${file.name}" securely to ${bucket}!`, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
        style={{
          borderColor: "var(--border-default)",
          backgroundColor: "var(--bg-surface-elevated)",
          color: "var(--text-primary)",
        }}
      >
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : uploadedName ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Upload className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
        )}
        <span className="truncate">
          {uploading ? "Uploading..." : uploadedName ? `Uploaded: ${uploadedName}` : label}
        </span>
      </button>
    </div>
  );
}

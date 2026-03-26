"use client";

import { useRef, useState } from "react";
import { uploadMedia } from "@/api/upload.api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
}

const MAX_BYTES = 200 * 1024 * 1024;
const ACCEPT = "image/*,video/*";

export function ImageUpload({ value, onChange, label = "Icon" }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (file.size > MAX_BYTES) {
      setError("File must be under 200 MB");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const url = await uploadMedia(file);
      onChange(url);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // reset so same file can be re-selected
    e.target.value = "";
  };

  const handleRemove = () => {
    onChange("");
    setError(null);
  };

  const isVideo = value && /\.(mp4|webm|ogg|mov)$/i.test(value);

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>

      {value ? (
        <div className="flex items-center gap-3">
          {isVideo ? (
            <video
              src={value}
              className="h-16 w-16 rounded-md border object-cover"
              muted
              playsInline
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Preview"
              className="h-16 w-16 rounded-md border object-cover"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
          <div className="flex flex-col gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-3 text-xs"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? "Uploading..." : "Change"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-3 text-xs text-destructive hover:text-destructive"
              onClick={handleRemove}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border bg-muted/40 transition-colors hover:bg-muted/60"
        >
          {uploading ? (
            <p className="text-xs text-muted-foreground">Uploading...</p>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              <p className="text-xs text-muted-foreground">
                Click to upload image or video (max 200 MB)
              </p>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={handleChange}
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

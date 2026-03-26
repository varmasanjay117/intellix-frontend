"use client";

import { NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { cn } from "@/lib/utils";

export function ImageNodeView({ node, selected }: NodeViewProps) {
  const { src, alt, title } = node.attrs as {
    src: string;
    alt?: string;
    title?: string;
  };

  const isUploading = typeof src === "string" && src.startsWith("blob:");

  return (
    <NodeViewWrapper
      className="relative inline-block max-w-full"
      data-drag-handle
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt ?? ""}
        title={title ?? undefined}
        className={cn(
          "max-w-full rounded-md",
          selected && "outline outline-2 outline-offset-2 outline-primary",
          isUploading && "opacity-50",
        )}
      />

      {isUploading && (
        <div className="absolute inset-0 flex items-center justify-center rounded-md bg-background/60">
          {/* Spinner */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-[10px] font-medium text-muted-foreground">
              Uploading…
            </span>
          </div>
        </div>
      )}
    </NodeViewWrapper>
  );
}

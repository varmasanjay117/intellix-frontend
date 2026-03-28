"use client";

import { useRef } from "react";
import { NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { cn } from "@/lib/utils";

export function ImageNodeView({ node, selected, updateAttributes }: NodeViewProps) {
  const wrapperRef = useRef<HTMLSpanElement | null>(null);
  const { src, alt, title, width, height } = node.attrs as {
    src: string;
    alt?: string;
    title?: string;
    width?: string | number | null;
    height?: string | number | null;
  };
  const isUploading = typeof src === "string" && src.startsWith("blob:");
  const resolvedWidth = width ? Number(width) : undefined;
  const resolvedHeight = height ? Number(height) : undefined;

  const handleResizeStart = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const imageElement = wrapperRef.current?.querySelector("img");
    if (!imageElement) return;

    const startX = event.clientX;
    const startY = event.clientY;
    const startWidth = imageElement.getBoundingClientRect().width;
    const startHeight = imageElement.getBoundingClientRect().height;
    const aspectRatio = startWidth / Math.max(startHeight, 1);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const nextWidth = Math.max(120, Math.round(startWidth + (moveEvent.clientX - startX)));
      const nextHeight = Math.max(
        80,
        Math.round(startHeight + (moveEvent.clientY - startY)),
      );

      const widthDrivenHeight = Math.round(nextWidth / Math.max(aspectRatio, 0.1));
      const finalHeight = Math.max(nextHeight, widthDrivenHeight);

      updateAttributes({
        width: String(nextWidth),
        height: String(finalHeight),
      });
    };

    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };

  return (
    <NodeViewWrapper
      ref={wrapperRef}
      className="relative inline-block max-w-full"
      data-drag-handle
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt ?? ""}
        title={title ?? undefined}
        width={resolvedWidth}
        height={resolvedHeight}
        style={{
          width: resolvedWidth ? `${resolvedWidth}px` : undefined,
          height: resolvedHeight ? `${resolvedHeight}px` : undefined,
        }}
        className={cn(
          "max-w-full rounded-md object-contain",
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

      {selected && !isUploading ? (
        <button
          type="button"
          contentEditable={false}
          onPointerDown={handleResizeStart}
          className="absolute bottom-1 right-1 h-4 w-4 cursor-se-resize rounded-sm border border-white bg-primary shadow-sm"
          aria-label="Resize image"
        />
      ) : null}
    </NodeViewWrapper>
  );
}

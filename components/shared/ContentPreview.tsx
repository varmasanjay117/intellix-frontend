"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Mathematics from "@tiptap/extension-mathematics";
import { TextStyle } from "@tiptap/extension-text-style";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import "katex/dist/katex.min.css";
import "@/components/shared/RichTextEditor/rich-text-editor.css";
import { cn } from "@/lib/utils";

type ContentPreviewProps = {
  htmlContent?: string | null;
  children?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  emptyMessage?: string;
};

export function ContentPreview({
  htmlContent,
  children,
  className,
  contentClassName,
  emptyMessage,
}: ContentPreviewProps) {
  const content = htmlContent ?? String(children ?? "");

  const editor = useEditor({
    immediatelyRender: false,
    editable: false,
    content,
    extensions: [
      StarterKit,
      Image.configure({ allowBase64: true }),
      Link.configure({
        openOnClick: true,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      TextStyle,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
      }),
      TableKit.configure({
        table: {
          resizable: true,
          HTMLAttributes: { class: "tiptap-table" },
        },
        tableCell: { HTMLAttributes: { class: "tiptap-td" } },
        tableHeader: { HTMLAttributes: { class: "tiptap-th" } },
      }),
      Subscript,
      Superscript,
      Mathematics.configure({
        katexOptions: { throwOnError: false },
      }),
    ],
  });

  useEffect(() => {
    if (editor && !editor.isDestroyed && content !== editor.getHTML()) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <div className={cn("content-preview", className)}>
      <EditorContent
        editor={editor}
        className={cn("rich-text-content content-preview-content", contentClassName)}
      />
      {!content?.trim() && emptyMessage ? (
        <p className="px-4 pb-4 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : null}
    </div>
  );
}

export default ContentPreview;

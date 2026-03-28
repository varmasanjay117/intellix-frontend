"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorContent, ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import Mathematics from "@tiptap/extension-mathematics";
import Typography from "@tiptap/extension-typography";
import FileHandler from "@tiptap/extension-file-handler";
import "katex/dist/katex.min.css";
import "./rich-text-editor.css";
import { cn } from "@/lib/utils";
import { Toolbar } from "./Toolbar";
import { ImageNodeView } from "./ImageNodeView";
import { insertImageWithUpload } from "./upload-image";
import type { MathEditState } from "./MathPopover";

const ImageWithLoader = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element) => element.getAttribute("width"),
        renderHTML: (attributes) =>
          attributes.width ? { width: attributes.width } : {},
      },
      height: {
        default: null,
        parseHTML: (element) => element.getAttribute("height"),
        renderHTML: (attributes) =>
          attributes.height ? { height: attributes.height } : {},
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageNodeView);
  },
}).configure({ allowBase64: true, inline: true });

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  maxHeight?: number;
  disabled?: boolean;
  className?: string;
  editorContentClassName?: string;
  showCharCount?: boolean;
  maxLength?: number;
  toolbarVisibility?: "always" | "focus" | "hidden";
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Start typing...",
  minHeight = 120,
  maxHeight,
  disabled = false,
  className,
  editorContentClassName,
  showCharCount = false,
  maxLength,
  toolbarVisibility = "always",
}: RichTextEditorProps) {
  const [mathEdit, setMathEdit] = useState<MathEditState | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        strike: {},
        bold: {},
        italic: {},
        blockquote: {},
        horizontalRule: {},
        bulletList: {},
        orderedList: {},
        listItem: {},
        code: {},
        codeBlock: false,
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      ImageWithLoader,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
      Typography,
      Mathematics,
      FileHandler.configure({
        allowedMimeTypes: ALLOWED_IMAGE_TYPES,
        onPaste(currentEditor, files) {
          files.forEach((file) => {
            insertImageWithUpload(currentEditor, file);
          });
        },
        onDrop(currentEditor, files, pos) {
          files.forEach((file) => {
            currentEditor.chain().setTextSelection(pos).run();
            insertImageWithUpload(currentEditor, file);
          });
        },
      }),
      ...(maxLength
        ? [CharacterCount.configure({ limit: maxLength })]
        : [CharacterCount]),
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    immediatelyRender: false,
  });

  // Double-click on a rendered math node → open MathPopover in edit mode.
  // We query the real DOM attrs written by the extension (data-type, data-latex)
  // because those are always accurate even after re-renders.
  useEffect(() => {
    if (!editor) return;

    const container = editor.view.dom;

    const handleDblClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Both InlineMath and BlockMath NodeViews write data-type and data-latex
      const mathEl = target.closest<HTMLElement>(
        '[data-type="inline-math"], [data-type="block-math"]',
      );
      if (!mathEl) return;

      const latex = mathEl.getAttribute("data-latex") ?? "";
      const type: MathEditState["type"] =
        mathEl.dataset.type === "inline-math" ? "inlineMath" : "blockMath";

      // posAtDOM gives the ProseMirror doc position for this atom node
      const pos = editor.view.posAtDOM(mathEl, 0);

      event.preventDefault();
      event.stopPropagation();
      setMathEdit({ latex, pos, type });
    };

    container.addEventListener("dblclick", handleDblClick);
    return () => container.removeEventListener("dblclick", handleDblClick);
  }, [editor]);

  // Sync external value changes (e.g. form reset)
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  // Keep editable in sync with disabled prop
  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [disabled, editor]);

  if (!editor) return null;

  const charCount = editor.storage.characterCount?.characters?.() ?? 0;

  return (
    <div
      className={cn(
        "group rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      {!disabled && toolbarVisibility !== "hidden" && (
        <Toolbar
          editor={editor}
          mathEdit={mathEdit}
          onMathEditDone={() => setMathEdit(null)}
          className={cn(
            toolbarVisibility === "focus" &&
              "max-h-0 overflow-hidden border-b-0 px-0 py-0 opacity-0 transition-all group-focus-within:max-h-24 group-focus-within:border-b group-focus-within:px-2 group-focus-within:py-1.5 group-focus-within:opacity-100",
          )}
        />
      )}
      <EditorContent
        editor={editor}
        className={cn("rich-text-content", editorContentClassName)}
        style={{
          minHeight,
          maxHeight: maxHeight ?? undefined,
          overflowY: maxHeight ? "auto" : undefined,
        }}
      />
      {showCharCount && (
        <div className="border-t border-input px-3 py-1 text-right text-xs text-muted-foreground">
          {charCount}
          {maxLength ? ` / ${maxLength}` : ""} characters
        </div>
      )}
    </div>
  );
}

export default RichTextEditor;

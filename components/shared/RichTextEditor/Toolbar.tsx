"use client";

import { useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  RemoveFormatting,
  Highlighter,
  Code,
  Quote,
  Minus,
  List,
  ListOrdered,
  Subscript,
  Superscript,
  Unlink,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo,
  Redo,
  Type,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToolbarButton } from "./ToolbarButton";
import { ToolbarDivider } from "./ToolbarDivider";
import { LinkPopover } from "./LinkPopover";
import { ImageDialog } from "./ImageDialog";
import { MathPopover } from "./MathPopover";
import type { MathEditState } from "./MathPopover";

interface ToolbarProps {
  editor: Editor;
  mathEdit?: MathEditState | null;
  onMathEditDone?: () => void;
  className?: string;
}

export function Toolbar({ editor, mathEdit, onMathEditDone, className }: ToolbarProps) {
  const highlightColorRef = useRef<HTMLInputElement>(null);
  const textColorRef = useRef<HTMLInputElement>(null);
  const [highlightColor, setHighlightColor] = useState("#fef3c7");
  const [textColor, setTextColor] = useState("#000000");

  return (
    <TooltipProvider delayDuration={400}>
      <div className={cn("flex flex-wrap items-center gap-0.5 border-b border-border px-2 py-1.5", className)}>
        {/* Group 1 — Inline marks */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          tooltip="Bold"
        >
          <Bold className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          tooltip="Italic"
        >
          <Italic className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive("underline")}
          tooltip="Underline"
        >
          <Underline className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive("strike")}
          tooltip="Strikethrough"
        >
          <Strikethrough className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().unsetAllMarks().run()}
          tooltip="Remove Formatting"
        >
          <RemoveFormatting className="size-3.5" />
        </ToolbarButton>

        {/* Highlight with color picker */}
        <div className="flex items-center">
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHighlight({ color: highlightColor }).run()
            }
            isActive={editor.isActive("highlight")}
            tooltip="Highlight"
          >
            <Highlighter className="size-3.5" />
          </ToolbarButton>
          <input
            ref={highlightColorRef}
            type="color"
            value={highlightColor}
            onChange={(e) => {
              setHighlightColor(e.target.value);
              editor.chain().focus().setHighlight({ color: e.target.value }).run();
            }}
            className="h-2.5 w-2.5 cursor-pointer rounded-full border-0 bg-transparent p-0 opacity-60 hover:opacity-100"
            title="Highlight color"
          />
        </div>

        {/* Text color with color picker */}
        <div className="flex items-center">
          <ToolbarButton
            onClick={() => textColorRef.current?.click()}
            tooltip="Text Color"
          >
            <span className="relative flex items-center justify-center">
              <Type className="size-3.5" />
              <span
                className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full"
                style={{ backgroundColor: textColor }}
              />
            </span>
          </ToolbarButton>
          <input
            ref={textColorRef}
            type="color"
            value={textColor}
            onChange={(e) => {
              setTextColor(e.target.value);
              editor.chain().focus().setColor(e.target.value).run();
            }}
            className="h-0 w-0 opacity-0"
            tabIndex={-1}
          />
        </div>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCode().run()}
          isActive={editor.isActive("code")}
          tooltip="Inline Code"
        >
          <Code className="size-3.5" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Group 2 — Headings */}
        {([1, 2, 3, 4] as const).map((level) => (
          <ToolbarButton
            key={level}
            onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
            isActive={editor.isActive("heading", { level })}
            tooltip={`Heading ${level}`}
            className="w-auto px-1.5 text-xs font-bold"
          >
            H{level}
          </ToolbarButton>
        ))}

        <ToolbarDivider />

        {/* Group 3 — Blocks */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive("blockquote")}
          tooltip="Blockquote"
        >
          <Quote className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          tooltip="Horizontal Rule"
        >
          <Minus className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          tooltip="Bullet List"
        >
          <List className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          tooltip="Ordered List"
        >
          <ListOrdered className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          isActive={editor.isActive("subscript")}
          tooltip="Subscript"
        >
          <Subscript className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          isActive={editor.isActive("superscript")}
          tooltip="Superscript"
        >
          <Superscript className="size-3.5" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Group 4 — Link, Image, Math */}
        <LinkPopover editor={editor} />

        <ToolbarButton
          onClick={() => editor.chain().focus().unsetLink().run()}
          disabled={!editor.isActive("link")}
          tooltip="Remove Link"
        >
          <Unlink className="size-3.5" />
        </ToolbarButton>

        <ImageDialog editor={editor} />

        <MathPopover
          editor={editor}
          mathEdit={mathEdit}
          onMathEditDone={onMathEditDone}
        />

        <ToolbarDivider />

        {/* Group 5 — Text align */}
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          isActive={editor.isActive({ textAlign: "left" })}
          tooltip="Align Left"
        >
          <AlignLeft className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          isActive={editor.isActive({ textAlign: "center" })}
          tooltip="Align Center"
        >
          <AlignCenter className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          isActive={editor.isActive({ textAlign: "right" })}
          tooltip="Align Right"
        >
          <AlignRight className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          isActive={editor.isActive({ textAlign: "justify" })}
          tooltip="Justify"
        >
          <AlignJustify className="size-3.5" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Group 6 — History */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          tooltip="Undo"
        >
          <Undo className="size-3.5" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          tooltip="Redo"
        >
          <Redo className="size-3.5" />
        </ToolbarButton>
      </div>
    </TooltipProvider>
  );
}

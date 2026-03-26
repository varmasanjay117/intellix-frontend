"use client";

import { useMemo, useState, useEffect } from "react";
import type { Editor } from "@tiptap/react";
import katex from "katex";
import { Sigma } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface MathEditState {
  latex: string;
  pos: number;
  type: "inlineMath" | "blockMath";
}

// Alias for the chain commands that @tiptap/extension-mathematics adds at runtime
type MathChain = {
  insertInlineMath: (opts: { latex: string }) => MathChain;
  insertBlockMath: (opts: { latex: string }) => MathChain;
  updateInlineMath: (opts: { latex: string; pos: number }) => MathChain;
  updateBlockMath: (opts: { latex: string; pos: number }) => MathChain;
  run: () => boolean;
};

interface MathPopoverProps {
  editor: Editor;
  /** Set by RichTextEditor when the user clicks an existing math node */
  mathEdit?: MathEditState | null;
  onMathEditDone?: () => void;
}

export function MathPopover({ editor, mathEdit, onMathEditDone }: MathPopoverProps) {
  const [open, setOpen] = useState(false);
  const [latex, setLatex] = useState("");
  // null = inserting new node; non-null = editing existing node
  const [editState, setEditState] = useState<MathEditState | null>(null);

  // When the parent signals an edit (click on existing equation), open with prefill
  useEffect(() => {
    if (mathEdit) {
      setLatex(mathEdit.latex);
      setEditState(mathEdit);
      setOpen(true);
    }
  }, [mathEdit]);

  const handleOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v) {
      // Reset on close
      setLatex("");
      setEditState(null);
      onMathEditDone?.();
    }
  };

  const preview = useMemo(() => {
    if (!latex.trim()) return null;
    try {
      return katex.renderToString(latex, { throwOnError: true, displayMode: false });
    } catch {
      return null;
    }
  }, [latex]);

  const previewError = useMemo(() => {
    if (!latex.trim()) return null;
    try {
      katex.renderToString(latex, { throwOnError: true });
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Invalid LaTeX";
    }
  }, [latex]);

  const chain = () => editor.chain().focus() as unknown as MathChain;

  const handleInline = () => {
    if (!latex.trim() || previewError) return;
    if (editState?.type === "inlineMath") {
      chain().updateInlineMath({ latex, pos: editState.pos }).run();
    } else {
      chain().insertInlineMath({ latex }).run();
    }
    handleOpenChange(false);
  };

  const handleBlock = () => {
    if (!latex.trim() || previewError) return;
    if (editState?.type === "blockMath") {
      chain().updateBlockMath({ latex, pos: editState.pos }).run();
    } else {
      chain().insertBlockMath({ latex }).run();
    }
    handleOpenChange(false);
  };

  const isEditing = editState !== null;
  const canSubmit = !!latex.trim() && !previewError;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      {/*
        onMouseDown only prevents editor blur.
        Radix's click on PopoverTrigger handles the toggle — no double-fire.
      */}
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
            "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
          title="Insert / Edit Math (LaTeX)"
        >
          <Sigma className="size-3.5" />
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-80" align="start">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">
            {isEditing ? "Edit Math" : "Insert Math (LaTeX)"}
          </p>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="rte-math-input" className="text-xs">
              LaTeX expression
            </Label>
            <textarea
              id="rte-math-input"
              placeholder="\frac{a}{b} + \sqrt{c}"
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              autoFocus
            />
          </div>

          {latex.trim() && (
            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-muted-foreground">Preview</p>
              <div className="min-h-8 rounded-md border border-border bg-muted/30 px-3 py-2">
                {preview ? (
                  <span
                    className="text-sm"
                    dangerouslySetInnerHTML={{ __html: preview }}
                  />
                ) : previewError ? (
                  <p className="text-xs text-destructive">{previewError}</p>
                ) : null}
              </div>
            </div>
          )}

          {isEditing ? (
            /* ── Edit mode: single Update button (preserves node type) ── */
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-3 text-xs"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-7 px-3 text-xs"
                disabled={!canSubmit}
                onClick={editState.type === "inlineMath" ? handleInline : handleBlock}
              >
                Update
              </Button>
            </div>
          ) : (
            /* ── Insert mode: choose inline or block ── */
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 flex-1 px-2 text-xs"
                disabled={!canSubmit}
                onClick={handleInline}
              >
                Inline <code className="ml-1 text-[10px]">$…$</code>
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-7 flex-1 px-2 text-xs"
                disabled={!canSubmit}
                onClick={handleBlock}
              >
                Block <code className="ml-1 text-[10px]">$$…$$</code>
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

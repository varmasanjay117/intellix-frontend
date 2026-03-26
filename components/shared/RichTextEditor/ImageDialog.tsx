"use client";

import { useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { ImageIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToolbarButton } from "./ToolbarButton";
import { insertImageWithUpload } from "./upload-image";

interface ImageDialogProps {
  editor: Editor;
}

export function ImageDialog({ editor }: ImageDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const close = () => {
    setOpen(false);
    setUrl("");
  };

  // URL tab — insert directly (no upload needed)
  const handleUrlInsert = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    editor.chain().focus().setImage({ src: trimmed }).run();
    close();
  };

  // Upload tab — close dialog immediately, upload runs in editor background
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    close(); // Dialog closes right away
    insertImageWithUpload(editor, file); // Blob preview + spinner shown in editor
  };

  return (
    <>
      <ToolbarButton
        onClick={() => setOpen(true)}
        isActive={editor.isActive("image")}
        tooltip="Insert Image"
      >
        <ImageIcon className="size-3.5" />
      </ToolbarButton>

      <Dialog open={open} onOpenChange={(v) => !v && close()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Insert Image</DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="upload">
            <TabsList className="w-full">
              <TabsTrigger value="upload" className="flex-1">
                Upload
              </TabsTrigger>
              <TabsTrigger value="url" className="flex-1">
                URL
              </TabsTrigger>
            </TabsList>

            {/* ── Upload tab ─────────────────────────────── */}
            <TabsContent value="upload">
              <div className="flex flex-col gap-3 pt-2">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-muted/40 transition-colors hover:bg-muted/60"
                >
                  <ImageIcon className="size-5 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    Click to upload — image will load in the editor
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <p className="text-xs text-muted-foreground">
                  You can also paste or drag an image directly into the editor.
                </p>
              </div>
            </TabsContent>

            {/* ── URL tab ────────────────────────────────── */}
            <TabsContent value="url">
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="rte-image-url" className="text-xs">
                    Image URL
                  </Label>
                  <Input
                    id="rte-image-url"
                    placeholder="https://example.com/image.png"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleUrlInsert()}
                    autoFocus
                  />
                </div>
                {url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt="Preview"
                    className="max-h-32 w-auto rounded-md border border-border object-contain"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                    onLoad={(e) => (e.currentTarget.style.display = "block")}
                  />
                )}
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-3 text-xs"
                    onClick={close}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-7 px-3 text-xs"
                    disabled={!url.trim()}
                    onClick={handleUrlInsert}
                  >
                    Insert
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}

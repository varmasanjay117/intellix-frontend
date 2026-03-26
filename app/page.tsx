"use client";

import { useState } from "react";
import RichTextEditor from "@/components/shared/RichTextEditor";

export default function Page() {
  const [value, setValue] = useState("<p>Hello <strong>world</strong>!</p>");

  return (
    <div className="mx-auto max-w-3xl p-8 flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Rich Text Editor Test</h1>

      <RichTextEditor
        value={value}
        onChange={setValue}
        placeholder="Start typing..."
        minHeight={200}
        showCharCount
        maxLength={5000}
      />

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-medium text-muted-foreground">HTML output</p>
        <pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 text-xs">
          {value}
        </pre>
      </div>
    </div>
  );
}

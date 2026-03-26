import type { Editor } from "@tiptap/react";
import { uploadMedia } from "@/api/upload.api";

/**
 * Replaces the src of an image node that still has a blob URL.
 * Pass `null` as newSrc to delete the node (upload failed).
 */
function replaceImageSrc(
  editor: Editor,
  blobUrl: string,
  newSrc: string | null,
) {
  const { state, view } = editor;
  const { tr } = state;
  let found = false;

  state.doc.descendants((node, pos) => {
    if (
      node.type.name === "image" &&
      node.attrs.src === blobUrl &&
      !found
    ) {
      if (newSrc) {
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, src: newSrc });
      } else {
        tr.delete(pos, pos + node.nodeSize);
      }
      found = true;
    }
  });

  if (found) view.dispatch(tr);
}

/**
 * Inserts an image immediately using a local blob URL (instant preview +
 * loading indicator), uploads the file to the server, then swaps the blob
 * URL for the real server URL.  On failure the placeholder is removed.
 */
export async function insertImageWithUpload(
  editor: Editor,
  file: File,
): Promise<void> {
  const blobUrl = URL.createObjectURL(file);

  // Immediately visible in editor — NodeView detects blob: → shows spinner
  editor.chain().focus().setImage({ src: blobUrl }).run();

  try {
    const serverUrl = await uploadMedia(file);
    replaceImageSrc(editor, blobUrl, serverUrl);
  } catch {
    replaceImageSrc(editor, blobUrl, null);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

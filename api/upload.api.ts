import apiClient from "./axios";

export async function uploadMedia(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);

  const res = await apiClient.post<{ url: string }>("/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data.url;
}

export async function deleteMedia(key: string): Promise<void> {
  await apiClient.delete("/upload", { data: { key } });
}

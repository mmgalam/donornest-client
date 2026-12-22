export async function uploadImage(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;
  if (!apiKey) {
    throw new Error("Image upload service is not configured.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Image upload failed.");
  }

  const data = (await res.json()) as {
    success?: boolean;
    data?: { url?: string };
  };

  if (!data.success || !data.data?.url) {
    throw new Error("Image upload failed.");
  }

  return data.data.url;
}

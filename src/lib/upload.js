import { api } from "./api";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const validateImageFile = (file) => {
  if (!file) return "Please choose an image file.";
  if (!ALLOWED.includes(file.type)) return "Only JPG, PNG, WebP or GIF images are allowed.";
  if (file.size > MAX_BYTES) return "Image must be 5 MB or smaller.";
  return null;
};

// Signed Cloudinary upload: the server issues { signature, timestamp,
// apiKey, cloudName, folder }; the file goes straight to Cloudinary.
// Throws a friendly error when uploads are not configured so callers can
// fall back to pasting an image URL.
export const uploadImage = async (file) => {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);

  let sig;
  try {
    const res = await api.uploadSignature();
    sig = res?.data || res;
  } catch {
    throw new Error(
      "Image upload is not configured yet. Please paste an image URL instead."
    );
  }
  const cloudName = sig?.cloudName || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName || !sig?.signature || !sig?.apiKey) {
    throw new Error(
      "Image upload is not configured yet. Please paste an image URL instead."
    );
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  if (sig.folder) form.append("folder", sig.folder);

  let response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error("Upload failed — could not reach Cloudinary. Please try again or paste an image URL.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Upload failed. Please try again or paste an image URL.");
  }
  return data.secure_url;
};

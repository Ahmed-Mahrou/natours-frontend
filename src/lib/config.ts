const trim = (s: string) => s.replace(/\/+$/, "");

export const API_URL = trim(
  import.meta.env.VITE_API_URL || "https://natourz.enzonic.dev/api/v1",
);
export const IMG_URL = trim(
  import.meta.env.VITE_IMG_URL || "https://natourz.enzonic.dev/img/tours",
);
export const USER_IMG_URL = trim(
  import.meta.env.VITE_USER_IMG_URL || IMG_URL.replace(/\/tours$/, "/users"),
);

type ImgRef = string | { url?: string | null } | null | undefined;

const isUrl = (v: string) => /^https?:\/\//i.test(v);

// Photos uploaded through Cloudinary come back as absolute URLs, and one backend
// version stores them as { url, publicId }. Older records are plain filenames.
const toPath = (ref: ImgRef): string => {
  if (!ref) return "";
  if (typeof ref === "string") return ref;
  return ref.url ?? "";
};

export const tourImg = (ref?: ImgRef) => {
  const file = toPath(ref);
  return file ? (isUrl(file) ? file : `${IMG_URL}/${file}`) : "";
};

export const userImg = (ref?: ImgRef) => {
  const file = toPath(ref);
  return file && isUrl(file)
    ? file
    : `${USER_IMG_URL}/${file || "default.jpg"}`;
};

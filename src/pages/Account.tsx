import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { api, toApiError, tokenStore, UPLOAD_TIMEOUT } from "../lib/api";
import { userImg } from "../lib/config";
import { Field, FormError } from "../components/Field";
import { isEmail } from "../lib/format";

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-white p-7 ring-1 ring-forest-800/10 sm:p-9">
      <h2 className="text-2xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const Ok = ({ m }: { m: string | null }) =>
  m ? (
    <div
      role="status"
      className="rounded-xl bg-forest-50 px-4 py-3 text-sm text-forest-800"
    >
      {m}
    </div>
  ) : null;

// The backend keeps 4 MB as the multer limit and Vercel rejects bodies over about
// 4.5 MB, so anything bigger never reaches the upload code.
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

function checkPhoto(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type))
    return "Pick a JPEG, PNG or WebP image.";
  if (file.size > MAX_PHOTO_BYTES)
    return "That photo is over 4 MB. Pick a smaller one.";
  return null;
}

const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default function Account() {
  const { user, setUser, logout } = useAuth();
  const nav = useNavigate();
  const [p, setP] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
  });
  const [pErr, setPErr] = useState<string | null>(null);
  const [pOk, setPOk] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pw, setPw] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [wErr, setWErr] = useState<string | null>(null);
  const [wOk, setWOk] = useState<string | null>(null);

  // Local preview of the picked file, freed when the file changes or the page goes away.
  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  if (!user) return null;

  const shownPhoto = preview ?? userImg(user.photo);

  function pickPhoto(file: File | null) {
    setPErr(null);
    setPOk(null);
    if (!file) return setPhoto(null);
    const problem = checkPhoto(file);
    if (problem) {
      setPhoto(null);
      setPickerKey((k) => k + 1);
      setPErr(problem);
      return;
    }
    setPhoto(file);
  }

  function clearPhoto() {
    setPhoto(null);
    setPickerKey((k) => k + 1);
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setPOk(null);
    if (p.name.trim().length < 2 || !isEmail(p.email))
      return setPErr("Enter your name and a valid email.");
    const photoProblem = photo ? checkPhoto(photo) : null;
    if (photoProblem) return setPErr(photoProblem);
    setPErr(null);
    setSaving(true);
    setProgress(0);
    try {
      // Backend uses multer: updateMe must be multipart/form-data. No Content-Type
      // header here on purpose, the browser sets it with the multipart boundary.
      const fd = new FormData();
      fd.append("name", p.name.trim());
      fd.append("email", p.email.trim());
      if (photo) fd.append("photo", photo);
      const { data } = await api.patch("/users/updateMe", fd, {
        timeout: UPLOAD_TIMEOUT,
        onUploadProgress: (ev) => {
          if (ev.total)
            setProgress(
              Math.min(100, Math.round((ev.loaded / ev.total) * 100)),
            );
        },
      });
      const u = data?.data?.user ?? data?.data?.data;
      if (u) setUser(u);
      const uploaded = !!photo;
      clearPhoto();
      setPOk(uploaded ? "Profile and photo updated." : "Profile updated.");
    } catch (err) {
      setPErr(toApiError(err).message);
    } finally {
      setSaving(false);
      setProgress(0);
    }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    setWOk(null);
    if (pw.newPassword.length < 8)
      return setWErr("New password needs at least 8 characters.");
    if (pw.newPassword !== pw.confirmNewPassword)
      return setWErr("New passwords do not match.");
    setWErr(null);
    try {
      const { data } = await api.patch("/users/changeMyPassword", pw);
      if (typeof data?.token === "string") tokenStore.set(data.token);
      setPw({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
      setWOk("Password changed.");
    } catch (err) {
      setWErr(toApiError(err).message);
    }
  }

  return (
    <div className="container-x max-w-3xl py-14 sm:py-20">
      <div className="flex items-center gap-5">
        <img
          src={userImg(user.photo)}
          alt=""
          className="h-20 w-20 rounded-full bg-forest-100 object-cover"
        />
        <div>
          <p className="eyebrow">{user.role}</p>
          <h1 className="text-4xl sm:text-5xl">{user.name}</h1>
          <p className="text-forest-900/60">{user.email}</p>
        </div>
      </div>

      <div className="mt-12 space-y-8">
        <Card title="Profile">
          <form onSubmit={saveProfile} className="space-y-5" noValidate>
            <FormError message={pErr} />
            <Ok m={pOk} />
            <Field
              label="Name"
              value={p.name}
              onChange={(e) => setP({ ...p, name: e.target.value })}
            />
            <Field
              label="Email"
              type="email"
              value={p.email}
              onChange={(e) => setP({ ...p, email: e.target.value })}
            />
            <div className="flex items-center gap-4">
              <img
                src={shownPhoto}
                alt=""
                className="h-16 w-16 shrink-0 rounded-full bg-forest-100 object-cover ring-1 ring-forest-800/10"
              />
              <div className="min-w-0 flex-1">
                <span className="mb-1.5 block text-sm font-medium">Photo</span>
                <input
                  key={pickerKey}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={saving}
                  className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-cream-200 file:px-4 file:py-2 file:text-sm file:font-semibold"
                  onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
                />
                <p className="mt-1 text-xs text-forest-900/50">
                  {photo
                    ? `${kb(photo.size)} ready to upload`
                    : "JPEG, PNG or WebP, up to 4 MB."}
                </p>
                {photo && (
                  <button
                    type="button"
                    onClick={clearPhoto}
                    disabled={saving}
                    className="mt-1 text-xs font-semibold text-clay-500 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            {saving && photo && (
              <div
                className="h-1.5 overflow-hidden rounded-full bg-forest-100"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-forest-700 transition-all"
                  style={{ width: `${Math.max(5, progress)}%` }}
                />
              </div>
            )}
            <button className="btn-primary" disabled={saving}>
              {saving
                ? photo
                  ? `Uploading… ${progress}%`
                  : "Saving…"
                : "Save changes"}
            </button>
          </form>
        </Card>
        <Card title="Change password">
          <form onSubmit={savePassword} className="space-y-5" noValidate>
            <FormError message={wErr} />
            <Ok m={wOk} />
            <Field
              label="Current password"
              type="password"
              autoComplete="current-password"
              value={pw.oldPassword}
              onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })}
            />
            <Field
              label="New password"
              type="password"
              autoComplete="new-password"
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
            />
            <Field
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={pw.confirmNewPassword}
              onChange={(e) =>
                setPw({ ...pw, confirmNewPassword: e.target.value })
              }
            />
            <button className="btn-primary">Update password</button>
          </form>
        </Card>
        <button
          className="btn-outline"
          onClick={async () => {
            await logout();
            nav("/");
          }}
        >
          Log out
        </button>
      </div>
    </div>
  );
}

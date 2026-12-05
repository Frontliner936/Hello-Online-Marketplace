"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createClient } from "../../lib/supabase/client";

const TESTIMONIALS_TABLE = "testimonials";
const TESTIMONIALS_BUCKET = "testimonials";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type TestimonialRecord = {
  id: string;
  image_path: string;
  caption: string;
  created_at: string;
};

type TestimonialImage = TestimonialRecord & { image_url: string };

function messageFor(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function TestimonyManager() {
  const [images, setImages] = useState<TestimonialImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from(TESTIMONIALS_TABLE)
        .select("id, image_path, caption, created_at")
        .order("created_at", { ascending: false });
      if (queryError) throw queryError;
      const records = (data || []) as TestimonialRecord[];
      setImages(records.map((record) => ({
        ...record,
        image_url: supabase.storage.from(TESTIMONIALS_BUCKET).getPublicUrl(record.image_path).data.publicUrl,
      })));
    } catch (loadError) {
      setError(messageFor(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadImages(); }, [loadImages]);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!file) {
      setError("Choose a photo to upload.");
      return;
    }
    const extension = IMAGE_EXTENSIONS[file.type];
    if (!extension) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("The image must be 5 MB or smaller.");
      return;
    }

    const form = event.currentTarget;
    setUploading(true);
    try {
      const supabase = createClient();
      const imagePath = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from(TESTIMONIALS_BUCKET).upload(imagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;

      const { data, error: insertError } = await supabase
        .from(TESTIMONIALS_TABLE)
        .insert({ image_path: imagePath, caption: caption.trim() })
        .select("id, image_path, caption, created_at")
        .single();
      if (insertError) {
        await supabase.storage.from(TESTIMONIALS_BUCKET).remove([imagePath]);
        throw insertError;
      }

      const record = data as TestimonialRecord;
      setImages((current) => [{
        ...record,
        image_url: supabase.storage.from(TESTIMONIALS_BUCKET).getPublicUrl(record.image_path).data.publicUrl,
      }, ...current]);
      setFile(null);
      setCaption("");
      form.reset();
      setNotice("Testimony photo added to the public gallery.");
    } catch (uploadError) {
      setError(messageFor(uploadError));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (image: TestimonialImage) => {
    if (!window.confirm("Remove this testimony photo from the public gallery?")) return;
    setError("");
    setNotice("");
    setDeletingId(image.id);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase.from(TESTIMONIALS_TABLE).delete().eq("id", image.id);
      if (deleteError) throw deleteError;
      setImages((current) => current.filter((item) => item.id !== image.id));
      const { error: storageError } = await supabase.storage.from(TESTIMONIALS_BUCKET).remove([image.image_path]);
      setNotice(storageError
        ? "Removed from the gallery, but the stored image could not be cleaned up."
        : "Testimony photo removed.");
    } catch (deleteError) {
      setError(messageFor(deleteError));
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="admin-panel admin-testimony-panel">
      <div className="admin-panel-head">
        <div><h2>Testimony photos</h2><p>Upload JPG, PNG, or WebP images up to 5 MB. Photos appear on the public Testimony page.</p></div>
      </div>
      <form className="admin-testimony-form" onSubmit={handleUpload}>
        <label>Photo <input type="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => setFile(event.currentTarget.files?.[0] || null)} /></label>
        <label>Caption (optional) <input type="text" maxLength={180} value={caption} onChange={(event) => setCaption(event.currentTarget.value)} placeholder="Add a short description" /></label>
        <button className="admin-yellow-btn" type="submit" disabled={uploading}>{uploading ? "Uploading…" : "Upload testimony photo"}</button>
      </form>
      {error && <p className="admin-testimony-message error" role="alert">{error}</p>}
      {notice && <p className="admin-testimony-message success" role="status">{notice}</p>}
      <div className="admin-panel-head admin-testimony-list-head"><div><h2>Published testimony</h2><p>{images.length} photo{images.length === 1 ? "" : "s"}</p></div></div>
      {loading && <p className="admin-empty" role="status">Loading photos…</p>}
      {!loading && images.length === 0 && <p className="admin-empty">No testimony photos have been uploaded yet.</p>}
      {!loading && images.length > 0 && <div className="admin-testimony-grid">
        {images.map((image) => <article className="admin-testimony-card" key={image.id}>
          <img src={image.image_url} alt={image.caption || "Customer testimony"} loading="lazy" />
          <div className="admin-testimony-card-info"><p>{image.caption || "No caption"}</p><button className="admin-outline-btn" type="button" onClick={() => void handleDelete(image)} disabled={deletingId === image.id}>{deletingId === image.id ? "Removing…" : "Remove photo"}</button></div>
        </article>)}
      </div>}
    </section>
  );
}

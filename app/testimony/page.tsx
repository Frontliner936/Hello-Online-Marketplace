"use client";

import "./testimony.css";
import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

const TESTIMONIALS_TABLE = "testimonials";
const TESTIMONIALS_BUCKET = "testimonials";

type TestimonialRecord = {
  id: string;
  image_path: string;
  caption: string;
  created_at: string;
};

type TestimonialImage = TestimonialRecord & { image_url: string };

export default function TestimonyPage() {
  const [images, setImages] = useState<TestimonialImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadImages = async () => {
      try {
        const supabase = createClient();
        const { data, error: queryError } = await supabase
          .from(TESTIMONIALS_TABLE)
          .select("id, image_path, caption, created_at")
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;
        const records = (data || []) as TestimonialRecord[];
        const gallery = records.map((record) => ({
          ...record,
          image_url: supabase.storage.from(TESTIMONIALS_BUCKET).getPublicUrl(record.image_path).data.publicUrl,
        }));
        if (active) setImages(gallery);
      } catch {
        if (active) setError("Testimony photos could not be loaded. Please refresh and try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadImages();
    return () => { active = false; };
  }, []);

  return (
    <main className="testimony-page">
      <header className="testimony-header">
        <a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a>
        <a className="directory-back" href="/">Back to home ↗</a>
      </header>
      <section className="testimony-hero">
        <span className="directory-kicker">CUSTOMER STORIES</span>
        <h1>Testimony</h1>
        <p>See the experiences shared by people who have used KALO ONLINE EXPERTS services.</p>
      </section>
      <section className="testimony-gallery" aria-label="Customer testimony photos">
        {loading && <div className="directory-state" role="status">Loading testimony photos…</div>}
        {error && <div className="directory-state directory-state-error" role="alert">{error}</div>}
        {!loading && !error && images.length === 0 && <div className="directory-state">No testimony photos have been added yet. Please check back soon.</div>}
        {!loading && !error && images.length > 0 && <div className="testimony-grid">
          {images.map((image) => <figure className="testimony-card" key={image.id}>
            <img src={image.image_url} alt={image.caption || "Customer testimony for KALO ONLINE EXPERTS"} loading="lazy" />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>)}
        </div>}
      </section>
    </main>
  );
}

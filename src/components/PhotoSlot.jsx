/**
 * A photo, or a labelled placeholder until the real one lands.
 *
 * This is how you build before the client has sent their images. Every image
 * on the site goes through here. A data entry without `src` renders a labelled
 * panel at the correct aspect ratio, so the layout is already final — filling
 * it in later is a one-field data change with NO markup edit.
 *
 *   { title: "…", img: undefined }   → placeholder, correct size
 *   { title: "…", img: "/x.webp" }   → the photo
 *
 * `ratio={null}` opts out of aspect-ratio sizing so the parent can flex-size
 * the slot instead — used when a photo must grow to match a text column's
 * height rather than hold a fixed crop.
 *
 * CROP POLICY: `object-cover` crops, and that is fine for portraits — but set
 * `objectPosition` so the crop keeps the subject ("center 35%", "center 100%").
 * For information-bearing images — charts, logos, scans, gallery frames —
 * pass `fit="contain"`, because cropping those destroys the content.
 */
export default function PhotoSlot({
  src,
  alt = "",
  label = "Photo",
  ratio = "4 / 5",
  rounded = "0.125rem",
  fit = "cover",
  objectPosition,
  className = "",
  style,
  loading = "lazy",
}) {
  const base = {
    ...(ratio ? { aspectRatio: ratio } : null),
    borderRadius: rounded,
    ...style,
  };

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`w-full ${fit === "contain" ? "object-contain" : "object-cover"} ${className}`}
        style={{ ...base, ...(objectPosition ? { objectPosition } : null) }}
      />
    );
  }

  return (
    <div className={`photo-slot w-full ${className}`} style={base}>
      <span>{label}</span>
    </div>
  );
}

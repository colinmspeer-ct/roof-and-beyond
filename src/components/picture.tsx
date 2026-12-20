import type { Photo } from "@/content/media";

export function Picture({
  photo,
  sizes,
  priority = false,
  className,
  imgClassName,
}: {
  photo: Photo;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <picture className={className}>
      {photo.avif ? <source srcSet={photo.avif} type="image/avif" sizes={sizes} /> : null}
      <source srcSet={photo.webp} type="image/webp" sizes={sizes} />
      <img
        src={photo.webp}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full object-cover ${imgClassName ?? ""}`}
      />
    </picture>
  );
}

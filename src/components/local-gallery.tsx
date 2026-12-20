import { Picture } from "@/components/picture";
import type { Photo } from "@/content/media";

export function LocalGallery({ photos }: { photos: Photo[] }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-5 px-4 pb-14 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo) => (
        <figure key={photo.webp} className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
          <div className="aspect-[4/3] overflow-hidden bg-paper">
            <Picture photo={photo} sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" className="block h-full" />
          </div>
          <figcaption className="px-4 py-3 text-xs leading-5 text-muted">{photo.alt}</figcaption>
        </figure>
      ))}
    </div>
  );
}

import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { GalleryImage } from "@/lib/bde-modules-mock";

function GalleryTile({ image, onOpen }: { image: GalleryImage; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative mb-3 block w-full overflow-hidden rounded-sm border border-border transition-shadow hover:shadow-md"
    >
      {!loaded ? <Skeleton className="absolute inset-0" /> : null}
      <img
        src={image.url}
        alt={image.description}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className="w-full transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </button>
  );
}

export function ImageLightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: {
  images: GalleryImage[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const image = index === null ? null : images[index];
  return (
    <Dialog open={!!image} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl border-none bg-primary p-2 text-primary-foreground [&>button]:hidden">
        <DialogTitle className="sr-only">{image?.description ?? "Photo"}</DialogTitle>
        {image ? <img src={image.url} alt={image.description} className="max-h-[80vh] w-full object-contain" /> : null}
        <div className="flex items-center justify-between gap-2 p-2">
          <p className="text-sm">{image?.description}</p>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Précédente" onClick={() => onIndexChange(((index ?? 0) - 1 + images.length) % images.length)}><ChevronLeft /></Button>
            <Button variant="ghost" size="icon" aria-label="Suivante" onClick={() => onIndexChange(((index ?? 0) + 1) % images.length)}><ChevronRight /></Button>
            <Button asChild variant="ghost" size="icon" aria-label="Télécharger"><a href={image?.url} download><Download /></a></Button>
            <Button variant="ghost" size="icon" aria-label="Fermer" onClick={onClose}><X /></Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DriveGallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState<number | null>(null);
  if (!images.length)
    return (
      <div className="border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        Les photos du dossier Google Drive du BDE apparaîtront ici une fois le dossier relié.
      </div>
    );
  return (
    <>
      <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 xl:columns-4">
        {images.map((img, i) => (
          <GalleryTile key={img.id} image={img} onOpen={() => setIndex(i)} />
        ))}
      </div>
      <ImageLightbox images={images} index={index} onIndexChange={setIndex} onClose={() => setIndex(null)} />
    </>
  );
}

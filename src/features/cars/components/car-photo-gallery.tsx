"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Upload,
  Star,
  Trash2,
  Loader2,
  X,
  ImageIcon,
  Download,
  Share2,
  ArrowRight,
} from "lucide-react";
import {
  useCarPhotos,
  useUploadCarPhoto,
  useDeleteCarPhoto,
  useSetPrimaryCarPhoto,
} from "../hooks/use-car-photos";
import { useCar } from "../hooks/use-car";
import { carPhotosApi, type CarPhoto } from "../api/car-photos-api";
import { downloadFile, shareFile } from "@/src/lib/file-action-utils";
import { AuthenticatedImage } from "@/src/components/ui/authenticated-image";
import { endpoints } from "@/src/lib/endpoints";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";

interface CarPhotoGalleryProps {
  carId: string;
  isOwner?: boolean;
  isWizardMode?: boolean;
}

export function CarPhotoGallery({
  carId,
  isOwner = true,
  isWizardMode = false,
}: CarPhotoGalleryProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<CarPhoto | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const { data: car } = useCar(carId);
  const { data: photos = [], isLoading, isError } = useCarPhotos(carId);
  const uploadPhoto = useUploadCarPhoto(carId);
  const deletePhoto = useDeleteCarPhoto(carId);
  const setPrimaryPhoto = useSetPrimaryCarPhoto(carId);

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPhoto(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedPhoto]);

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    deletePhoto.mutate(deleteTargetId, {
      onSettled: () => {
        setDeleteTargetId(null);
      },
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      await uploadPhoto.mutateAsync(file);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Header & Upload Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink">
            <Camera className="size-4" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
              Car photos
            </h2>
            <p className="text-xs text-ink-muted">
              The primary photo appears on inventory cards and buyer listings.
            </p>
          </div>
        </div>

        {isOwner && (
          <div className="shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              multiple
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadPhoto.isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
            >
              {uploadPhoto.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" strokeWidth={2.25} />
              )}
              <span>Upload photos</span>
            </button>
          </div>
        )}
      </div>

      {/* Loading / Error / Empty / Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="aspect-4/3 animate-pulse rounded-2xl border border-line bg-inset"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-danger/25 bg-danger-light p-6 text-center text-xs font-medium text-danger">
          Couldn&apos;t load car photos. Please refresh and try again.
        </div>
      ) : photos.length === 0 ? (
        <div
          onClick={() => isOwner && fileInputRef.current?.click()}
          className={[
            "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas px-6 py-12 text-center transition-colors",
            isOwner ? "cursor-pointer hover:border-line-focus" : "",
          ].join(" ")}
        >
          <span className="mb-3 grid size-11 place-items-center rounded-xl border border-line bg-card text-ink-muted">
            <ImageIcon className="size-5" strokeWidth={1.75} />
          </span>
          <p className="font-heading text-base font-bold text-ink">
            No photos uploaded yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-ink-muted">
            {isOwner
              ? "Click here to upload exterior and interior photos for your sales team."
              : "No showroom photos available for this vehicle."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className={[
                "group relative overflow-hidden rounded-2xl border bg-card transition-all hover:shadow-bento",
                photo.is_primary
                  ? "border-accent ring-2 ring-accent-light"
                  : "border-line hover:border-line-focus",
              ].join(" ")}
            >
              <div
                onClick={() => setSelectedPhoto(photo)}
                className="aspect-4/3 w-full cursor-pointer overflow-hidden bg-inset"
              >
                <AuthenticatedImage
                  src={endpoints.cars.photoFile(carId, photo.id)}
                  alt="Car photo"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {photo.is_primary && (
                <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-highlight px-2.5 py-0.5 text-[10px] font-bold text-highlight-ink shadow-bento">
                  <Star className="size-3 fill-current stroke-none" />
                  <span>Primary</span>
                </div>
              )}

              {isOwner && (
                <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 opacity-95 transition-opacity group-hover:opacity-100">
                  {!photo.is_primary && (
                    <button
                      type="button"
                      onClick={() => setPrimaryPhoto.mutate(photo.id)}
                      disabled={setPrimaryPhoto.isPending}
                      title="Set as primary photo"
                      aria-label="Set as primary photo"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-footer/85 text-footer-ink backdrop-blur-sm transition-colors hover:bg-highlight hover:text-highlight-ink"
                    >
                      <Star className="size-3.5" strokeWidth={2} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(photo.id)}
                    disabled={deletePhoto.isPending}
                    title="Delete photo"
                    aria-label="Delete photo"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-footer/85 text-footer-ink backdrop-blur-sm transition-colors hover:bg-danger hover:text-inverse"
                  >
                    <Trash2 className="size-3.5" strokeWidth={2} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Wizard Footer */}
      {isWizardMode && (
        <div className="flex justify-end border-t border-line pt-4">
          <div className="flex w-full flex-col items-center gap-2.5 sm:w-auto sm:flex-row-reverse">
            <button
              type="button"
              onClick={() =>
                router.push(`/owner/cars/${carId}/refurbishment`)
              }
              className="group inline-flex w-full min-w-44 cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:w-auto"
            >
              <span>Next: Refurbishment</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => router.push("/owner/inventory")}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-line bg-card px-5 py-3 text-xs font-semibold text-ink-muted transition-colors hover:border-line-focus hover:text-ink sm:w-auto"
            >
              Leave for now
            </button>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-elevated shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line bg-card px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                {selectedPhoto.is_primary && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-0.5 text-[10px] font-bold text-highlight-ink">
                    <Star className="size-3 fill-current stroke-none" />
                    Primary
                  </span>
                )}
                <span className="font-mono text-xs text-ink-subtle">
                  Uploaded {new Date(selectedPhoto.created_at).toLocaleDateString("en-IN")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {(() => {
                  const vehiclePrefix = car
                    ? `${car.reg_number ? car.reg_number : `${car.make}_${car.model}`}`
                    : "Car";
                  const photoIdx = photos.findIndex((p) => p.id === selectedPhoto.id);
                  const photoFilename = `${vehiclePrefix}-photo-${photoIdx >= 0 ? photoIdx + 1 : "1"}.jpg`;

                  return (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFile({
                            fetchBlob: () =>
                              carPhotosApi.getPhotoFileBlob(carId, selectedPhoto.id),
                            fileName: photoFilename,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
                        title="Download photo"
                      >
                        <Download className="size-3.5" />
                        <span className="hidden sm:inline">Download</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          shareFile({
                            fetchBlob: () =>
                              carPhotosApi.getPhotoFileBlob(carId, selectedPhoto.id),
                            fileName: photoFilename,
                            title: `${car ? `${car.make} ${car.model}` : "Vehicle"} Photo`,
                            text: car?.reg_number
                              ? `Registration: ${car.reg_number}`
                              : undefined,
                            mimeType: "image/jpeg",
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success transition-opacity hover:opacity-85"
                        title="Share photo"
                      >
                        <Share2 className="size-3.5" />
                        <span className="hidden sm:inline">Share</span>
                      </button>
                    </>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="cursor-pointer rounded-full border border-line bg-canvas p-1.5 text-ink-subtle transition-colors hover:border-line-focus hover:text-ink"
                  aria-label="Close preview"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex min-h-[300px] items-center justify-center bg-inset p-4">
              <AuthenticatedImage
                src={endpoints.cars.photoFile(carId, selectedPhoto.id)}
                alt="Enlarged car photo"
                className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain shadow-bento"
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        isLoading={deletePhoto.isPending}
        title="Delete car photo"
        description="Are you sure you want to delete this photo? This action cannot be undone."
        confirmText="Delete photo"
        cancelText="Cancel"
        variant="danger"
        icon={<Trash2 className="size-5 text-danger" strokeWidth={2} />}
      />
    </div>
  );
}

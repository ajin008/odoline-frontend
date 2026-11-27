"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Trash2,
  Eye,
  Loader2,
  ArrowRight,
  AlertCircle,
  Check,
  X,
  Share2,
  Plus,
  Download,
} from "lucide-react";
import {
  DOCUMENT_CONFIGS,
  DocumentType,
  DocumentConfigItem,
  GroupedDocType,
  CarDocumentFile,
} from "../type/document-types";
import { useCarDocuments } from "../hooks/use-documents";
import { useDocumentActions } from "../hooks/use-document-actions";
import { useCar } from "../hooks/use-car";
import { shareCarDocument } from "../utils/share-car-document";
import { documentsApi } from "../api/documents-api";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";
import { downloadFile, shareFile } from "@/src/lib/file-action-utils";
import {
  AuthenticatedImage,
  AuthenticatedIframe,
} from "@/src/components/ui/authenticated-image";
import { endpoints } from "@/src/lib/endpoints";

interface DocumentsGridProps {
  carId: string;
  isWizardMode?: boolean;
}

function DocumentsGridSkeleton() {
  return (
    <div className="space-y-5">
      <div className="h-18 w-full animate-pulse rounded-2xl border border-line bg-canvas" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex h-44 flex-col justify-between rounded-2xl border border-line bg-canvas p-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="size-8 animate-pulse rounded-xl bg-inset" />
                <div className="space-y-1.5">
                  <div className="h-3 w-24 animate-pulse rounded bg-inset" />
                  <div className="h-2.5 w-14 animate-pulse rounded bg-inset" />
                </div>
              </div>
              <div className="h-2.5 w-3/4 animate-pulse rounded bg-inset" />
            </div>
            <div className="border-t border-line pt-3">
              <div className="h-9 w-full animate-pulse rounded-full bg-inset" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DocumentsGrid({
  carId,
  isWizardMode = false,
}: DocumentsGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isIntakePage = pathname.endsWith("/intake");

  const { data: car } = useCar(carId);
  const { data: documents = [], isLoading } = useCarDocuments(carId);

  const {
    uploadAndCompressFiles,
    fetchDocumentUrl,
    deleteDocument,
    isUploading,
    isDeleting,
  } = useDocumentActions(carId);

  const [selectedDocType, setSelectedDocType] = useState<DocumentType | null>(
    null
  );
  const [previewItem, setPreviewItem] = useState<{
    id?: string;
    url: string;
    mimeType: string;
    name?: string;
  } | null>(null);
  const [loadingPreviewId, setLoadingPreviewId] = useState<string | null>(null);
  const [loadingShareId, setLoadingShareId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    if (!previewItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewItem(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [previewItem]);

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    deleteDocument(deleteTargetId);
    setDeleteTargetId(null);
  };

  const handleCardClick = (config: DocumentConfigItem) => {
    const group = (documents as GroupedDocType[]).find(
      (g) =>
        (g.doc_type ||
          (g as unknown as { document_type?: string }).document_type) ===
        config.type
    );
    const existingFiles = group?.files || [];
    const hasPdf =
      existingFiles.some((f) => f.mime_type === "application/pdf") ||
      group?.kind === "pdf";

    if (hasPdf) {
      toast.error(
        "PDF document is complete. Delete the existing file to upload a new one."
      );
      return;
    }

    if (existingFiles.length >= 20) {
      toast.error("Maximum 20 images uploaded for this document type.");
      return;
    }

    setSelectedDocType(config.type);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0 || !selectedDocType) return;

    const group = (documents as GroupedDocType[]).find(
      (g) =>
        (g.doc_type ||
          (g as unknown as { document_type?: string }).document_type) ===
        selectedDocType
    );
    const existingFiles = group?.files || [];
    const existingCount = existingFiles.length;
    const hasPdf =
      existingFiles.some((f) => f.mime_type === "application/pdf") ||
      group?.kind === "pdf";
    const isImageDoc =
      !hasPdf && (existingCount > 0 ? group?.kind === "image" : true);

    const pdfsInBatch = selectedFiles.filter(
      (f) => f.type === "application/pdf"
    );
    const imagesInBatch = selectedFiles.filter((f) =>
      f.type.startsWith("image/")
    );

    if (pdfsInBatch.length > 0 && imagesInBatch.length > 0) {
      toast.error("Cannot mix PDF and image files for a single document type.");
      return;
    }
    if (pdfsInBatch.length > 1) {
      toast.error("Only 1 PDF file is allowed per document type.");
      return;
    }
    if (hasPdf) {
      toast.error(
        "PDF document is complete. Delete the existing file to upload a new one."
      );
      return;
    }
    if (existingCount > 0 && isImageDoc && pdfsInBatch.length > 0) {
      toast.error(
        "Cannot upload a PDF to a document type that already contains images."
      );
      return;
    }
    if (isImageDoc && imagesInBatch.length > 0) {
      if (existingCount + imagesInBatch.length > 20) {
        toast.error(
          `Uploading ${imagesInBatch.length} images would exceed maximum of 20 images (currently has ${existingCount}).`
        );
        return;
      }
    }

    await uploadAndCompressFiles(selectedFiles, selectedDocType);
  };

  const handleViewPreview = async (doc: {
    id: string;
    mime_type?: string;
    original_name?: string;
    file_url?: string;
  }) => {
    if (doc.file_url) {
      setPreviewItem({
        id: doc.id,
        url: doc.file_url,
        mimeType: doc.mime_type || "image/jpeg",
        name: doc.original_name,
      });
      return;
    }

    setLoadingPreviewId(doc.id);
    const url = await fetchDocumentUrl(doc.id);
    setLoadingPreviewId(null);
    if (url) {
      setPreviewItem({
        id: doc.id,
        url,
        mimeType: doc.mime_type || "image/jpeg",
        name: doc.original_name,
      });
    }
  };

  const handleShareDocument = async (
    doc: {
      id: string;
      mime_type?: string;
      original_name?: string;
    },
    docLabel: string
  ) => {
    setLoadingShareId(doc.id);
    await shareCarDocument({
      carId,
      documentId: doc.id,
      docLabel,
      originalName: doc.original_name,
      mimeType: doc.mime_type,
      regNumber: car?.reg_number,
      makeModel: car ? `${car.make} ${car.model}` : undefined,
    });
    setLoadingShareId(null);
  };

  if (isLoading) {
    return <DocumentsGridSkeleton />;
  }

  const uploadedTypes = new Set(
    (documents as GroupedDocType[])
      .filter((g) => g.count > 0 || (g.files && g.files.length > 0))
      .map(
        (g) =>
          g.doc_type ||
          (g as unknown as { document_type?: string }).document_type
      )
  );
  const missingHardDocs = DOCUMENT_CONFIGS.filter(
    (cfg) => cfg.isHardDoc && !uploadedTypes.has(cfg.type)
  );
  const canProceed = missingHardDocs.length === 0;

  return (
    <>
      <div className="relative space-y-5 font-sans select-none">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          accept="image/jpeg, image/png, image/webp, application/pdf"
          className="hidden"
        />

        {/* Status Banner */}
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span
              className={[
                "mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl",
                canProceed
                  ? "bg-success-light text-success"
                  : "bg-warning-light text-warning",
              ].join(" ")}
            >
              {canProceed ? (
                <CheckCircle2 className="size-4.5" strokeWidth={2} />
              ) : (
                <AlertCircle className="size-4.5" strokeWidth={2} />
              )}
            </span>

            <div>
              <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
                {canProceed
                  ? "Required documents complete"
                  : "Required documents pending"}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                {canProceed
                  ? "All mandatory records are uploaded. You can proceed to refurbishment or add optional documents."
                  : `Upload ${missingHardDocs
                      .map((d) => d.label)
                      .join(" and ")} to unlock refurbishment.`}
              </p>
            </div>
          </div>

          <span
            className={[
              "hidden shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold sm:inline-flex",
              canProceed
                ? "bg-success-light text-success"
                : "bg-warning-light text-warning",
            ].join(" ")}
          >
            {canProceed ? "Ready" : "Action required"}
          </span>
        </div>

        {/* Document Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOCUMENT_CONFIGS.map((config) => {
            const group = (documents as GroupedDocType[]).find(
              (g) =>
                (g.doc_type ||
                  (g as unknown as { document_type?: string }).document_type) ===
                config.type
            );
            const files: CarDocumentFile[] = group?.files || [];
            const count = files.length;
            const hasPdf =
              files.some((f) => f.mime_type === "application/pdf") ||
              group?.kind === "pdf";
            const isUploaded = count > 0;
            const isThisCardUploading =
              isUploading && selectedDocType === config.type;

            const isUrgentUpload = !isUploaded && isIntakePage && config.isHardDoc;

            return (
              <div
                key={config.type}
                className="flex flex-col justify-between rounded-2xl border border-line bg-canvas p-4 transition-colors hover:border-line-focus"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={[
                          "grid size-9 shrink-0 place-items-center rounded-xl",
                          isUploaded
                            ? "bg-success-light text-success"
                            : isUrgentUpload
                              ? "bg-warning-light text-warning"
                              : "border border-line bg-card text-ink-muted",
                        ].join(" ")}
                      >
                        {isUploaded ? (
                          <Check className="size-4" strokeWidth={2.5} />
                        ) : (
                          <FileText className="size-4" strokeWidth={1.75} />
                        )}
                      </span>

                      <div className="min-w-0">
                        <h3 className="truncate font-heading text-sm font-bold text-ink">
                          {config.label}
                        </h3>

                        {isUploaded ? (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                            {hasPdf
                              ? "PDF uploaded"
                              : `${count} image${count > 1 ? "s" : ""}`}
                          </span>
                        ) : (
                          <span
                            className={[
                              "mt-0.5 inline-block font-mono text-[10px] font-semibold uppercase tracking-[0.1em]",
                              config.isHardDoc ? "text-warning" : "text-ink-subtle",
                            ].join(" ")}
                          >
                            {config.isHardDoc ? "Required" : "Optional"}
                          </span>
                        )}
                      </div>
                    </div>

                    {!hasPdf && isUploaded && (
                      <span className="shrink-0 rounded-full border border-line bg-card px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-ink-muted">
                        {count}/20
                      </span>
                    )}
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {config.description}
                  </p>

                  {/* Uploaded Files Preview */}
                  {isUploaded && (
                    <div className="pt-1">
                      {hasPdf ? (
                        <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-danger-light text-danger">
                            <FileText className="size-4" strokeWidth={1.75} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink">
                              {files[0]?.original_name || "Document.pdf"}
                            </p>
                            <span className="font-mono text-[10px] text-ink-subtle">
                              PDF document
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {files.map((file) => (
                            <div
                              key={file.id}
                              onClick={() => handleViewPreview(file)}
                              className="group/thumb relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-line bg-inset sm:size-22"
                            >
                              <AuthenticatedImage
                                src={endpoints.cars.documentFile(carId, file.id)}
                                alt={file.original_name}
                                className="size-full object-cover transition-transform duration-200 group-hover/thumb:scale-105"
                              />

                              <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/45 opacity-90 transition-opacity hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewPreview(file);
                                  }}
                                  className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-footer/85 text-footer-ink transition-colors hover:bg-cta"
                                  title="View image"
                                  aria-label="View image"
                                >
                                  <Eye className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteTargetId(file.id);
                                  }}
                                  className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-danger text-inverse transition-opacity hover:opacity-90"
                                  title="Delete image"
                                  aria-label="Delete image"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="mt-4 border-t border-line pt-3">
                  {isUploaded ? (
                    hasPdf ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewPreview(files[0])}
                            disabled={
                              loadingPreviewId === files[0]?.id ||
                              loadingShareId === files[0]?.id
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold text-ink border border-line transition-colors hover:border-line-focus disabled:opacity-50"
                          >
                            {loadingPreviewId === files[0]?.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Eye className="size-3.5" />
                            )}
                            <span>View PDF</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleShareDocument(files[0], config.label)
                            }
                            disabled={
                              loadingPreviewId === files[0]?.id ||
                              loadingShareId === files[0]?.id
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-success-light px-2.5 py-1 text-xs font-semibold text-success transition-opacity hover:opacity-85 disabled:opacity-50"
                            title="Share document"
                          >
                            {loadingShareId === files[0]?.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Share2 className="size-3.5" />
                            )}
                            <span>Share</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setDeleteTargetId(files[0]?.id)}
                          disabled={isDeleting}
                          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-danger-light hover:text-danger disabled:opacity-50"
                          title="Delete document"
                          aria-label="Delete document"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        {count < 20 ? (
                          <button
                            type="button"
                            disabled={isThisCardUploading}
                            onClick={() => handleCardClick(config)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-accent transition-opacity hover:opacity-80 disabled:opacity-50"
                          >
                            {isThisCardUploading ? (
                              <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Uploading…</span>
                              </>
                            ) : (
                              <>
                                <Plus className="size-3.5" strokeWidth={2.25} />
                                <span>Add more images</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-[11px] text-ink-subtle">
                            Max 20 images reached
                          </span>
                        )}

                        <span className="font-mono text-[10px] text-ink-subtle">
                          {count} file{count > 1 ? "s" : ""}
                        </span>
                      </div>
                    )
                  ) : (
                    <button
                      type="button"
                      disabled={isThisCardUploading}
                      onClick={() => handleCardClick(config)}
                      className={[
                        "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-50",
                        isUrgentUpload
                          ? "border-transparent bg-cta text-cta-ink shadow-bento hover:bg-cta-hover"
                          : "border-line bg-card text-ink hover:border-line-focus",
                      ].join(" ")}
                    >
                      {isThisCardUploading ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin" />
                          <span>Uploading…</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="size-3.5" />
                          <span>Upload file</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Wizard Footer */}
        {isWizardMode && (
          <div className="flex justify-end border-t border-line pt-4">
            <div className="flex w-full flex-col items-center gap-2.5 sm:w-auto sm:flex-row-reverse">
              <button
                type="button"
                disabled={!canProceed}
                onClick={() => router.push(`/owner/cars/${carId}/photos`)}
                className="group inline-flex w-full min-w-44 cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 sm:w-auto"
              >
                <span>Next: Car photos</span>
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
      </div>

      {/* Document Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-elevated shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="z-10 flex items-center justify-between border-b border-line bg-card px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-2">
                <h3 className="truncate font-heading text-sm font-bold text-ink">
                  {previewItem.name || "Document preview"}
                </h3>
                {previewItem.mimeType === "application/pdf" && (
                  <span className="shrink-0 rounded-full bg-danger-light px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-danger">
                    PDF
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {(() => {
                  const vehiclePrefix = car
                    ? `${
                        car.reg_number
                          ? car.reg_number
                          : `${car.make}_${car.model}`
                      }`
                    : "Vehicle";
                  const ext =
                    previewItem.mimeType === "application/pdf"
                      ? ".pdf"
                      : ".jpg";
                  const docFilename = `${vehiclePrefix}_${
                    previewItem.name || "Document"
                  }${ext}`;

                  return (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          downloadFile({
                            fetchBlob: previewItem.id
                              ? () =>
                                  documentsApi.downloadFileBlob(
                                    carId,
                                    previewItem.id!
                                  )
                              : undefined,
                            url: previewItem.id ? undefined : previewItem.url,
                            fileName: docFilename,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
                        title="Download file"
                      >
                        <Download className="size-3.5" />
                        <span className="hidden sm:inline">Download</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          shareFile({
                            fetchBlob: previewItem.id
                              ? () =>
                                  documentsApi.downloadFileBlob(
                                    carId,
                                    previewItem.id!
                                  )
                              : undefined,
                            url: previewItem.id ? undefined : previewItem.url,
                            fileName: docFilename,
                            title: `${
                              car ? `${car.make} ${car.model}` : "Vehicle"
                            } - ${previewItem.name || "Document"}`,
                            text: car?.reg_number
                              ? `Registration: ${car.reg_number}`
                              : undefined,
                            mimeType: previewItem.mimeType,
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success transition-opacity hover:opacity-85"
                        title="Share file"
                      >
                        <Share2 className="size-3.5" />
                        <span className="hidden sm:inline">Share</span>
                      </button>
                    </>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="cursor-pointer rounded-full border border-line bg-canvas p-1.5 text-ink-subtle transition-colors hover:border-line-focus hover:text-ink"
                  aria-label="Close preview"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex min-h-[60vh] flex-1 items-center justify-center overflow-hidden bg-inset p-3">
              {previewItem.mimeType === "application/pdf" ? (
                <AuthenticatedIframe
                  src={
                    previewItem.id
                      ? endpoints.cars.documentFile(carId, previewItem.id)
                      : previewItem.url
                  }
                  title={previewItem.name || "PDF Document Preview"}
                  className="h-[75vh] min-h-[480px] w-full rounded-xl border border-line bg-card"
                />
              ) : (
                <AuthenticatedImage
                  src={
                    previewItem.id
                      ? endpoints.cars.documentFile(carId, previewItem.id)
                      : previewItem.url
                  }
                  alt="Document preview"
                  className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain shadow-bento"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Delete document file"
        description="Are you sure you want to delete this file? If it is the last file for this document type, it will be marked as missing."
        confirmText="Delete file"
        cancelText="Cancel"
        variant="danger"
        icon={<Trash2 className="size-5 text-danger" strokeWidth={2} />}
      />
    </>
  );
}

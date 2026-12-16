"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { uploadEventImage } from "@/app/(admin)/admin/(portal)/events/upload-action";
import { CHURCH_IMAGE_OPTIONS } from "./church-image-options";
import { shrinkForUpload } from "./shrink-image";
import { FieldError, buttonClass, inputClass } from "./ui";

export function EventImageField({ initial, error }: { initial: string; error?: string }) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProblem("Please choose a photo (JPG, PNG or WebP).");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const data = new FormData();
      data.append("file", await shrinkForUpload(file));
      const result = await uploadEventImage(data);
      if ("error" in result) setProblem(result.error);
      else {
        setUrl(result.url);
        setPreviewFailed(false);
      }
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "The upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const choose = () => fileInput.current?.click();
  const previewable = url.startsWith("/") ? !url.startsWith("//") : /^https:\/\//.test(url);

  return (
    <div className="space-y-3">
      <input type="hidden" name="imageUrl" value={url} />
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => upload(e.target.files?.[0])}
      />

      {url ? (
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="relative aspect-video bg-muted">
            {busy && (
              <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-background/80 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
              </div>
            )}
            {previewable && !previewFailed ? (
              <Image
                src={url}
                alt="Event photo"
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover"
                onError={() => setPreviewFailed(true)}
              />
            ) : (
              <p className="flex h-full items-center justify-center px-4 text-sm text-muted-foreground">
                The photo could not be shown. Check the link.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 p-3">
            <button type="button" onClick={choose} disabled={busy} className={buttonClass("secondary", "h-9")}>
              <Upload className="h-4 w-4" /> Replace photo
            </button>
            <button
              type="button"
              onClick={() => {
                setUrl("");
                setProblem(null);
              }}
              disabled={busy}
              className={buttonClass("ghost", "h-9")}
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={choose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              choose();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            upload(e.dataTransfer.files?.[0]);
          }}
          className={`flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            dragging ? "border-primary bg-primary/5" : "border-border bg-muted/40 hover:bg-muted"
          }`}
        >
          {busy ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="text-sm">Uploading…</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-7 w-7 text-muted-foreground" />
              <span className="text-sm font-medium">Upload a photo</span>
              <span className="text-xs text-muted-foreground">
                Drag it here or click to choose from your device. Large photos are resized for you.
              </span>
            </>
          )}
        </div>
      )}

      {problem && <p className="text-sm text-destructive">{problem}</p>}
      <FieldError>{error}</FieldError>

      <div>
        <p className="mb-2 text-xs text-muted-foreground">Or use one of the church photos</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {CHURCH_IMAGE_OPTIONS.map((img) => (
            <button
              key={img.url}
              type="button"
              title={img.label}
              aria-label={`Use photo: ${img.label}`}
              aria-pressed={url === img.url}
              onClick={() => {
                setUrl(img.url);
                setProblem(null);
                setPreviewFailed(false);
              }}
              className={`relative aspect-square overflow-hidden rounded-md border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                url === img.url ? "border-primary" : "border-transparent hover:border-border"
              }`}
            >
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      {showLink ? (
        <div>
          <label htmlFor="imageLink" className="mb-1 block text-xs text-muted-foreground">
            Photo link (https://…)
          </label>
          <input
            id="imageLink"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value.trim());
              setPreviewFailed(false);
            }}
            placeholder="https://"
            className={inputClass}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setShowLink(true)} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
          <Link2 className="h-3.5 w-3.5" /> Use a link instead
        </button>
      )}
    </div>
  );
}

"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, RotateCcw } from "lucide-react";
import {
  resetSitePhoto,
  setSitePhoto,
  uploadSitePhoto,
} from "@/app/(admin)/admin/(portal)/images/actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SHAPE_HINT, type ImageOverrides, type ImageShape, type ImageSlot } from "@/lib/site-images";
import { shrinkForUpload } from "./shrink-image";
import { Badge, Card, Notice, buttonClass } from "./ui";

const FRAME: Record<ImageShape, string> = {
  banner: "aspect-[16/7]",
  landscape: "aspect-[4/3]",
  portrait: "aspect-[3/4]",
  square: "aspect-square",
  cutout: "aspect-[3/4]",
};

function Thumb({ src, shape, sizes }: { src: string; shape: ImageShape; sizes: string }) {
  return (
    <div className={`relative overflow-hidden rounded-md ${FRAME[shape]} ${shape === "cutout" ? "bg-[#11103a]" : "bg-muted"}`}>
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        unoptimized={src.startsWith("/api/uploads/")}
        className={shape === "cutout" ? "object-contain object-bottom" : "object-cover"}
      />
    </div>
  );
}

export function SitePhotos({
  slots,
  overrides,
  library,
  uploads,
}: {
  slots: ImageSlot[];
  overrides: ImageOverrides;
  library: string[];
  uploads: string[];
}) {
  const router = useRouter();
  const pages = useMemo(() => Array.from(new Set(slots.map((s) => s.page))), [slots]);
  const [page, setPage] = useState(pages[0]);
  const [editing, setEditing] = useState<ImageSlot | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const sections = useMemo(() => {
    const map = new Map<string, ImageSlot[]>();
    for (const s of slots.filter((s) => s.page === page)) {
      map.set(s.section, [...(map.get(s.section) ?? []), s]);
    }
    return Array.from(map.entries());
  }, [slots, page]);

  const current = (slot: ImageSlot) => overrides[slot.key] || slot.default;
  const changedCount = (p: string) => slots.filter((s) => s.page === p && overrides[s.key]).length;

  function done(message: string) {
    setEditing(null);
    setBusy(false);
    setNotice(message);
    startTransition(() => router.refresh());
  }

  async function choose(url: string) {
    if (!editing) return;
    setBusy(true);
    setProblem(null);
    const result = await setSitePhoto(editing.key, url);
    if (result.ok) done(`Updated: ${editing.section}, ${editing.label}.`);
    else {
      setProblem(result.error);
      setBusy(false);
    }
  }

  async function upload(file: File | undefined) {
    if (!file || !editing) return;
    setBusy(true);
    setProblem(null);
    try {
      const data = new FormData();
      data.append("file", await shrinkForUpload(file));
      const result = await uploadSitePhoto(editing.key, data);
      if (result.ok) done(`Updated: ${editing.section}, ${editing.label}.`);
      else {
        setProblem(result.error);
        setBusy(false);
      }
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "The upload failed. Please try again.");
      setBusy(false);
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function reset(slot: ImageSlot) {
    const result = await resetSitePhoto(slot.key);
    if (result.ok) done(`Back to the original photo: ${slot.section}, ${slot.label}.`);
    else setNotice(result.error);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Website pages">
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === page}
            onClick={() => setPage(p)}
            className={buttonClass(p === page ? "primary" : "secondary", "h-9")}
          >
            {p}
            {changedCount(p) > 0 && <span className="text-xs opacity-75">({changedCount(p)} changed)</span>}
          </button>
        ))}
      </div>

      {notice && <Notice>{notice}</Notice>}

      {sections.map(([section, items]) => (
        <Card key={section} className="space-y-4">
          <div>
            <h2 className="text-base font-semibold">{section}</h2>
            <p className="text-sm text-muted-foreground">{SHAPE_HINT[items[0].shape]}</p>
          </div>
          <div className={`grid gap-4 ${items[0].shape === "banner" ? "sm:grid-cols-1 lg:grid-cols-2" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"}`}>
            {items.map((slot) => (
              <div key={slot.key} className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setProblem(null);
                    setEditing(slot);
                  }}
                  className="group block w-full rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  aria-label={`Change photo: ${section}, ${slot.label}`}
                >
                  <div className="relative">
                    <Thumb src={current(slot)} shape={slot.shape} sizes="(max-width: 640px) 50vw, 200px" />
                    <span className="absolute inset-0 flex items-center justify-center rounded-md bg-black/0 text-sm font-medium text-white opacity-0 transition group-hover:bg-black/45 group-hover:opacity-100">
                      Change
                    </span>
                  </div>
                </button>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm leading-tight">{slot.label}</p>
                  {overrides[slot.key] && <Badge tone="success">Changed</Badge>}
                </div>
                {overrides[slot.key] && (
                  <button
                    type="button"
                    onClick={() => reset(slot)}
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                  >
                    <RotateCcw className="h-3 w-3" /> Use the original
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>
      ))}

      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => upload(e.target.files?.[0])}
      />

      <Dialog open={!!editing} onOpenChange={(open) => !open && !busy && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {editing.page}: {editing.section}
                </DialogTitle>
                <DialogDescription>
                  {editing.label}. {SHAPE_HINT[editing.shape]}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
                <div>
                  <p className="mb-2 text-xs text-muted-foreground">Now showing</p>
                  <Thumb src={current(editing)} shape={editing.shape} sizes="180px" />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    upload(e.dataTransfer.files?.[0]);
                  }}
                  className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/40 px-6 text-center hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      <span className="text-sm">Saving…</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-7 w-7 text-muted-foreground" />
                      <span className="text-sm font-medium">Upload a new photo</span>
                      <span className="text-xs text-muted-foreground">
                        Drag it here or click to choose. It is checked, cleaned and compressed before it goes live.
                      </span>
                    </>
                  )}
                </button>
              </div>

              {problem && <p className="text-sm text-destructive">{problem}</p>}

              {uploads.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium">Your uploads</p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {uploads.map((url) => (
                      <button
                        key={url}
                        type="button"
                        disabled={busy}
                        onClick={() => choose(url)}
                        aria-label="Use this uploaded photo"
                        className="relative aspect-square overflow-hidden rounded-md border-2 border-transparent hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Image src={url} alt="" fill unoptimized sizes="96px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 text-sm font-medium">Photos already on the site</p>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {library.map((url) => (
                    <button
                      key={url}
                      type="button"
                      disabled={busy}
                      onClick={() => choose(url)}
                      aria-label="Use this photo"
                      className={`relative aspect-square overflow-hidden rounded-md border-2 hover:border-primary focus-visible:outline-2 focus-visible:outline-primary ${
                        current(editing) === url ? "border-primary" : "border-transparent"
                      } ${url.includes("cutout") ? "bg-[#11103a]" : "bg-muted"}`}
                    >
                      <Image src={url} alt="" fill sizes="96px" className={url.includes("cutout") ? "object-contain object-bottom" : "object-cover"} />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

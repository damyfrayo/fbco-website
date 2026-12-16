"use client";

import { useState } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import ImageExtension from "@tiptap/extension-image";
import Image from "next/image";
import {
  Bold,
  ChevronDown,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Type,
  Underline,
  Undo2,
} from "lucide-react";
import { CHURCH_IMAGE_OPTIONS } from "@/components/admin/church-image-options";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buttonClass, FieldError, inputClass } from "@/components/admin/ui";

function ToolbarButton({
  editor,
  label,
  active = false,
  onClick,
  children,
}: {
  editor: Editor;
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      disabled={!editor.isEditable}
      className={buttonClass(active ? "primary" : "secondary", "h-9 w-9 px-0")}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  initialContent,
  onChange,
  error,
}: {
  initialContent: string;
  onChange: (html: string) => void;
  error?: string;
}) {
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [linkHref, setLinkHref] = useState("");
  const [linkError, setLinkError] = useState("");
  const [hasExistingLink, setHasExistingLink] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      TextStyle,
      FontSize,
      ImageExtension.configure({ allowBase64: false, inline: false }),
    ],
    content: initialContent,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
    editorProps: {
      attributes: {
        "aria-label": "Invitation message",
        "aria-multiline": "true",
        class: "min-h-56 px-4 py-3 text-sm leading-6 outline-none [&_h2]:my-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:my-2 [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-3 [&_blockquote]:border-y-2 [&_blockquote]:border-foreground [&_blockquote]:py-2 [&_a]:text-primary [&_a]:underline [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full",
      },
    },
  });

  if (!editor) return <div className="min-h-64 rounded-lg border border-input bg-background" />;

  const openLinkDialog = () => {
    setLinkHref(editor.getAttributes("link").href ?? "");
    setHasExistingLink(editor.isActive("link"));
    setLinkError("");
    setLinkDialogOpen(true);
  };

  const applyLink = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const raw = linkHref.trim();
    const href = /^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`;
    let url: URL;
    try {
      url = new URL(href);
    } catch {
      setLinkError("Enter a valid web address or email link.");
      return;
    }
    if (!["http:", "https:", "mailto:", "tel:"].includes(url.protocol)) {
      setLinkError("Use an http, https, mailto, or tel link.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    setLinkDialogOpen(false);
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkDialogOpen(false);
  };

  const insertImage = (image: (typeof CHURCH_IMAGE_OPTIONS)[number]) => {
    editor.chain().focus().setImage({ src: image.url, alt: image.label }).run();
    setImageDialogOpen(false);
  };

  const currentFontSize = editor.getAttributes("textStyle").fontSize ?? "16px";
  const fontSizes = ["12px", "14px", "16px", "18px", "20px", "24px", "32px"];

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 rounded-t-lg border border-input bg-secondary/40 p-2">
        <ToolbarButton editor={editor} label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><Underline className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough className="h-4 w-4" /></ToolbarButton>
        <span className="mx-1 hidden h-9 border-l border-border sm:block" />
        <ToolbarButton editor={editor} label="Heading 2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Heading 3" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Add link" active={editor.isActive("link")} onClick={openLinkDialog}><Link2 className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Insert image" active={imageDialogOpen} onClick={() => setImageDialogOpen(true)}><ImagePlus className="h-4 w-4" /></ToolbarButton>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Choose font size" className={buttonClass("secondary", "h-9 gap-1 px-2 text-xs")}>
              <Type className="h-4 w-4" />
              {currentFontSize.replace("px", "")} px
              <ChevronDown className="h-3 w-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {fontSizes.map((size) => (
              <DropdownMenuItem key={size} onSelect={() => editor.chain().focus().setFontSize(size).run()}>
                <span style={{ fontSize: size }}>{size.replace("px", "")} px</span>
                {currentFontSize === size && <span className="ml-auto text-xs text-muted-foreground">Current</span>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="mx-1 hidden h-9 border-l border-border sm:block" />
        <ToolbarButton editor={editor} label="Undo" onClick={() => editor.chain().focus().undo().run()}><Undo2 className="h-4 w-4" /></ToolbarButton>
        <ToolbarButton editor={editor} label="Redo" onClick={() => editor.chain().focus().redo().run()}><Redo2 className="h-4 w-4" /></ToolbarButton>
      </div>
      <div className="rounded-b-lg border border-t-0 border-input bg-background">
        <EditorContent editor={editor} />
      </div>
      <FieldError>{error}</FieldError>
      <p className="mt-1 text-xs text-muted-foreground">Select text to format it. Use headings, lists, links, and font sizes to style your message.</p>
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Insert an image</DialogTitle>
            <DialogDescription>Choose an image to insert at the current cursor position. You can add multiple images.</DialogDescription>
          </DialogHeader>
          <div className="grid max-h-[65dvh] grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-4">
            {CHURCH_IMAGE_OPTIONS.map((image) => (
              <button
                key={image.url}
                type="button"
                onClick={() => insertImage(image)}
                aria-label={`Insert ${image.label}`}
                className="group min-w-0 rounded-xl border border-border p-2 text-left transition hover:border-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="relative block aspect-square overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 30vw, 120px"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </span>
                <span className="mt-2 block truncate text-xs font-medium">{image.label}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a link</DialogTitle>
            <DialogDescription>Enter a website address, email address, or phone link for the selected text.</DialogDescription>
          </DialogHeader>
          <form onSubmit={applyLink} className="space-y-4">
            <label htmlFor="rich-text-link" className="block text-sm font-medium">Link address</label>
            <input
              id="rich-text-link"
              type="text"
              autoComplete="url"
              value={linkHref}
              onChange={(event) => {
                setLinkHref(event.target.value);
                setLinkError("");
              }}
              placeholder="https://example.com"
              className={inputClass}
            />
            {linkError && <p role="alert" className="text-sm text-destructive">{linkError}</p>}
            <div className="flex justify-end gap-2">
              {hasExistingLink && (
                <button type="button" onClick={removeLink} className={buttonClass("secondary")}>Remove link</button>
              )}
              <button type="submit" className={buttonClass()}>Apply link</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

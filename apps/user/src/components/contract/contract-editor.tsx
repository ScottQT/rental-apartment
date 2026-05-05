"use client";

import React from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Heading2, Italic, Pilcrow } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const VARIABLES = [
  "{{landlord_name}}",
  "{{tenant_name}}",
  "{{tenant_id_number}}",
  "{{room_address}}",
  "{{room_name}}",
  "{{price}}",
  "{{deposit}}",
  "{{start_date}}",
  "{{end_date}}",
  "{{rent_due_day}}",
] as const;

export function ContractEditor({
  value,
  onChange,
  placeholder,
  readOnly,
  className,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  className?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: value || "<p></p>",
    editable: !readOnly,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  React.useEffect(() => {
    if (!editor) return;
    const cur = editor.getHTML();
    if (value !== cur && value !== undefined) {
      editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
    }
  }, [editor, value]);

  const bar =
    !readOnly && editor ? (
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted-bg/40 px-2 py-1.5">
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("bold") ? "secondary" : "ghost"}
          className="h-8 px-2"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("italic") ? "secondary" : "ghost"}
          className="h-8 px-2"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant={editor.isActive("heading", { level: 2 }) ? "secondary" : "ghost"}
          className="h-8 px-2"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 px-2"
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          <Pilcrow className="h-4 w-4" />
        </Button>
        <div className="mx-1 h-5 w-px bg-border" />
        <div className="flex max-w-full flex-wrap gap-1">
          {VARIABLES.map((v) => (
            <Button
              key={v}
              type="button"
              size="sm"
              variant="secondary"
              className="h-8 max-w-full shrink-0 font-mono text-[9px] leading-tight"
              title={v}
              onClick={() => editor.chain().focus().insertContent(v).run()}
            >
              {v.replace(/\{\{|\}\}/g, "")}
            </Button>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      {bar}
      <EditorContent
        editor={editor}
        className={cn(
          "prose prose-sm dark:prose-invert max-w-none px-3 py-2",
          "min-h-[200px] focus:outline-none",
          "[&_.ProseMirror]:min-h-[180px] [&_.ProseMirror]:outline-none",
        )}
      />
    </div>
  );
}

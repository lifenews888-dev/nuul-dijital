"use client";

import { useState } from "react";
import { Check, Copy, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shows the generated development prompt with copy + expand. */
export function CopyPrompt({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the text is still selectable below */
    }
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="gradient" size="sm" onClick={copy}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Хуулсан" : "Промпт хуулах"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen((o) => !o)}>
          <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          {open ? "Хураах" : "Бүтнээр харах"}
        </Button>
      </div>
      <pre
        className={`mt-3 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-xs leading-relaxed text-muted-foreground ${open ? "max-h-[70vh]" : "max-h-48"}`}
      >
        {text}
      </pre>
    </div>
  );
}

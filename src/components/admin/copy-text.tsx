"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** A block of ready text with a copy button; the text stays editable before copying. */
export function CopyText({ text }: { text: string }) {
  const [value, setValue] = useState(text);
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the text is still selectable */
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={Math.min(18, value.split("\n").length + 1)}
        className="w-full rounded-xl border border-white/10 bg-white/[0.02] p-3 font-mono text-xs leading-relaxed outline-none focus:border-accent/50"
      />
      <div>
        <Button type="button" variant="gradient" size="sm" onClick={copy}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Хуулсан" : "Текст хуулах"}
        </Button>
      </div>
    </div>
  );
}

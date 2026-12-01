"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { LicenseCheckoutSheet } from "@/components/software/license-checkout-sheet";

/** "Pay this quotation" on the public quote page — same checkout as the catalogue. */
export function QuotePayButton({
  token,
  label,
  seats,
  termMonths,
  totalMnt,
  microsoftTerms,
}: {
  token: string;
  label: string;
  seats: number;
  termMonths: number;
  totalMnt: number;
  microsoftTerms?: string[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white"
      >
        <CreditCard className="size-4" /> Онлайнаар төлөх (QPay / шилжүүлэг)
      </button>
      <LicenseCheckoutSheet
        open={open}
        sku={token}
        quoteToken={token}
        productName={label}
        seats={seats}
        termMonths={termMonths}
        totalMnt={totalMnt}
        microsoftTerms={microsoftTerms}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

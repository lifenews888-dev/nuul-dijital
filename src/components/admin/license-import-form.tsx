"use client";

import { useActionState } from "react";
import { Loader2, Upload } from "lucide-react";
import { importLicensePriceList } from "@/app/(admin)/admin/catalogue/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** Paste a distributor price list; every SKU is created or repriced at once. */
export function LicenseImportForm() {
  const [state, action, pending] = useActionState(importLicensePriceList, null);
  return (
    <form action={action} className="space-y-3 admin-card p-5">
      <div>
        <h2 className="font-semibold">Үнийн жагсаалт оруулах</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Мөр бүрт: <code>sku, vendorSlug, нэр, хугацаа(сар), өртөг, валют[, хувилбар[, min, max[, тогтмол үнэ ₮[, quote]]]]</code> — Excel-ээс хуулж буулгаж болно (Tab ч болно).
          Байгаа SKU-ийн өртөг шинэчлэгдэнэ. Тогтмол үнэ (НӨАТ орсон) өгвөл томьёог үл тооно, хоосон бол арилгана; <code>quote</code> бол худалдан авалт биш үнийн санал руу чиглүүлнэ.
        </p>
      </div>
      <Textarea
        name="rows"
        rows={5}
        placeholder={"m365-bbasic-y, microsoft, Microsoft 365, 12, 72, USD, Business Basic\nkes-cloud-y, kaspersky, Kaspersky Endpoint Security Cloud, 12, 95000, MNT"}
        className="font-mono text-xs"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Импортлох
        </Button>
        {state && (
          <span className="text-sm text-muted-foreground">
            {state.ok} SKU шинэчлэгдлээ{state.errors.length ? ` · ${state.errors.length} мөр алдаатай` : ""}
          </span>
        )}
      </div>
      {state?.errors.length ? (
        <ul className="list-disc pl-5 text-xs text-red-300">
          {state.errors.slice(0, 10).map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}

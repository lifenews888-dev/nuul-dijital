"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LicenseItemsEditor } from "@/components/software/license-items-editor";
import { ORG_TYPES, type RequestedItem } from "@/data/license-guide";

/** Admin edits the exact lines — same picker the buyer uses. */
export function RequestItemsForm({
  id,
  initial,
  orgType,
  existingLicense,
  vendors,
  action,
}: {
  id: string;
  initial: RequestedItem[];
  orgType: string;
  existingLicense: string;
  vendors: { slug: string; name: string }[];
  action: (formData: FormData) => Promise<void>;
}) {
  const [items, setItems] = useState(initial);
  const named = items.map((i) => ({ ...i, vendorName: i.vendorName || vendors.find((v) => v.slug === i.vendor)?.name || "" }));
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="items" value={JSON.stringify(named)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Байгууллагын төрөл</span>
          <select
            name="orgType"
            defaultValue={orgType}
            className="h-11 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm outline-none focus:border-accent"
          >
            <option value="">—</option>
            {ORG_TYPES.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Сунгах лицензийн дугаар</span>
          <Input name="existingLicense" defaultValue={existingLicense} placeholder="Сунгалт бол" />
        </label>
      </div>
      <LicenseItemsEditor value={items} onChange={setItems} vendors={vendors} showGaps internal />
      <Button type="submit" size="sm" className="self-start">
        <Save className="size-4" /> Мөрүүдийг хадгалах
      </Button>
    </form>
  );
}

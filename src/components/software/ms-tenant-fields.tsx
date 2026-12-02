"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { splitEmails, type MsTenant } from "@/data/license-guide";

const SELECT =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-foreground outline-none focus:border-accent";

/**
 * Microsoft licences are activated in the customer's own Microsoft 365
 * tenant, through MONT's portal. These four answers are what that needs;
 * fields are named ms_* so a plain FormData picks them up.
 */
export function MsTenantFields({ initial, azure }: { initial?: MsTenant | null; azure?: boolean }) {
  const [has, setHas] = useState(initial?.has ?? "");
  return (
    <div className="rounded-2xl border border-accent/20 bg-accent/[0.04] p-4">
      <div className="mb-3 text-sm font-semibold">Microsoft лицензийг идэвхжүүлэхэд</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="ms_has">Танай байгууллага Microsoft 365 / Outlook-ийн байгууллагын бүртгэлтэй юу?</Label>
          <select id="ms_has" name="ms_has" value={has} onChange={(e) => setHas(e.target.value as MsTenant["has"] & string)} className={SELECT}>
            <option value="">Сонгох…</option>
            <option value="YES">Тийм — одоо ашиглаж байгаа</option>
            <option value="NO">Үгүй — шинээр үүсгэнэ</option>
            <option value="UNKNOWN">Мэдэхгүй байна</option>
          </select>
        </div>
        {has === "YES" && (
          <>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ms_domain">Microsoft-д бүртгэлтэй домэйн</Label>
              <Input id="ms_domain" name="ms_domain" defaultValue={initial?.domain} placeholder="company.mn эсвэл company.onmicrosoft.com" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ms_adminEmail">Global admin-ий имэйл</Label>
              <Input id="ms_adminEmail" name="ms_adminEmail" type="email" defaultValue={initial?.adminEmail} placeholder="admin@company.mn" />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="ms_tenantId">Tenant ID (мэдэж байвал)</Label>
              <Input id="ms_tenantId" name="ms_tenantId" defaultValue={initial?.tenantId} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
              <p className="text-xs text-muted-foreground">Admin имэйл рүү Нүүл Дижиталыг reseller-ээр баталгаажуулах урилга очно.</p>
            </div>
          </>
        )}
        {azure && (has === "YES" || has === "NO") && (
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="ms_azureOwners">Azure-ийг удирдах хүн (1–2 имэйл, таслалаар)</Label>
            <Input
              id="ms_azureOwners"
              name="ms_azureOwners"
              defaultValue={initial?.azureOwners?.join(", ")}
              placeholder="it@company.mn, cto@company.mn"
            />
            <p className="text-xs text-muted-foreground">
              Эдгээр хүн Azure-ийн Owner эрх авна. Имэйл нь танай Microsoft бүртгэлд холбогдсон домэйн дээрх байх ёстой.
            </p>
          </div>
        )}
        {has === "NO" && (
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="ms_domain">Шинэ бүртгэлийн нэр</Label>
            <Input id="ms_domain" name="ms_domain" defaultValue={initial?.domain} placeholder="company → company.onmicrosoft.com" />
            <p className="text-xs text-muted-foreground">Бүртгэлийг бид үүсгэж, өөрийн домэйнтой (company.mn) холбож өгнө.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Reads the ms_* fields back into an object. */
export function readMsTenant(fd: FormData): MsTenant | undefined {
  const has = String(fd.get("ms_has") ?? "");
  if (!has) return undefined;
  const v = (k: string) => String(fd.get(k) ?? "").trim() || undefined;
  const owners = splitEmails(String(fd.get("ms_azureOwners") ?? ""));
  return {
    has: has as MsTenant["has"],
    domain: v("ms_domain"),
    tenantId: v("ms_tenantId"),
    adminEmail: v("ms_adminEmail"),
    ...(owners.length ? { azureOwners: owners } : {}),
  };
}

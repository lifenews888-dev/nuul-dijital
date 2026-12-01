import Link from "next/link";
import { Pencil } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import { deleteLicenseProduct, saveLicensePricing } from "@/app/(admin)/admin/catalogue/actions";
import { AdminHeader, EmptyState, TableShell } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { LicenseImportForm } from "@/components/admin/license-import-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readPricingSettings } from "@/lib/licensing/pricing";
import { formatMnt, priceProduct, termLabel } from "@/lib/licensing/price";

export const dynamic = "force-dynamic";

export default async function AdminLicensesPage() {
  await requireUser();
  const [products, settings] = await Promise.all([
    safe(() => db.softwareProduct.findMany({ orderBy: [{ vendorSlug: "asc" }, { order: "asc" }, { name: "asc" }] }), []),
    readPricingSettings(),
  ]);
  const unpriced = products.filter((p) => p.active && !priceProduct(p, settings)).length;

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Лицензийн үнэ (SKU)"
        description="Дистрибьюторын өртөг × ханш × (1 + ашиг) × (1 + НӨАТ) — сайт дээр шууд үнэ, онлайн захиалга, автомат үнийн санал болно."
        newHref="/admin/catalogue/licenses/new"
      />

      <form action={saveLicensePricing} className="grid gap-4 rounded-2xl border border-accent/25 bg-accent/[0.05] p-5 sm:grid-cols-6 sm:items-end">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">USD ханш (₮, Монголбанк)</span>
          <Input name="usdRate" type="number" step="0.01" defaultValue={settings.usdRate || ""} placeholder="заавал" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Ханшийн нэмэгдэл %</span>
          <Input name="fxBufferPct" type="number" step="0.1" defaultValue={settings.fxBufferPct} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Ерөнхий ашиг %</span>
          <Input name="marginPct" type="number" step="0.1" defaultValue={settings.marginPct} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">НӨАТ %</span>
          <Input name="vatPct" type="number" step="0.1" defaultValue={settings.vatPct} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Бөөрөнхийлөх (₮)</span>
          <Input name="roundTo" type="number" defaultValue={settings.roundTo} />
        </label>
        <Button type="submit" variant="gradient">Хадгалах</Button>
        {!settings.usdRate && (
          <p className="text-xs text-amber-300 sm:col-span-6">
            USD ханш оруулаагүй тул долларын өртөгтэй SKU-ууд сайт дээр &quot;Үнийн санал авна&quot; гэж харагдана.
          </p>
        )}
      </form>

      <LicenseImportForm />

      {products.length === 0 ? (
        <EmptyState message="SKU нэмээгүй байна — сайт одоогоор зөвхөн үнийн санал хүлээж авна." />
      ) : (
        <>
          {unpriced > 0 && (
            <p className="text-sm text-amber-300">{unpriced} идэвхтэй SKU үнэгүй байна (өртөг эсвэл ханш дутуу).</p>
          )}
          <TableShell head={["SKU", "Бүтээгдэхүүн", "Хугацаа", "Өртөг", "Ашиг", "Сайт дээрх үнэ", "Төлөв", ""]}>
            {products.map((p) => {
              const price = priceProduct(p, settings);
              return (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.edition ? `${p.name} ${p.edition}` : p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.vendorSlug}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{termLabel(p.termMonths)}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.costPrice != null ? `${p.costPrice.toLocaleString("en-US")} ${p.costCurrency}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.priceMntOverride ? "тогтмол" : `${p.marginPct ?? settings.marginPct}%`}
                  </td>
                  <td className="px-4 py-3 font-semibold">{price ? formatMnt(price.unitMnt) : <span className="text-amber-300">—</span>}</td>
                  <td className="px-4 py-3">
                    {p.active ? <Badge variant="accent">{p.instantBuy ? "Шууд зарна" : "Санал"}</Badge> : <Badge>Нуусан</Badge>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/catalogue/licenses/${p.id}`}
                        aria-label="Засах"
                        className="flex size-8 items-center justify-center rounded-lg border border-white/10 hover:border-white/25"
                      >
                        <Pencil className="size-3.5" />
                      </Link>
                      <DeleteButton action={deleteLicenseProduct} id={p.id} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </TableShell>
        </>
      )}
    </div>
  );
}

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
import { formatMnt, marginFor, priceProduct, termLabel } from "@/lib/licensing/price";
import { LIST_TAX_PCT, checkAgainstList, listCheckMessage } from "@/data/list-prices";

export const dynamic = "force-dynamic";

/** Vendors with their own markup field; the rest use the default. */
const VENDOR_MARGIN_SLUGS: [string, string][] = [
  ["microsoft", "Microsoft"],
  ["adobe", "Adobe"],
  ["autodesk", "Autodesk"],
  ["kaspersky", "Kaspersky"],
  ["acronis", "Acronis"],
  ["veeam", "Veeam"],
  ["crowdstrike", "CrowdStrike"],
  ["trendai", "TrendAI"],
  ["forcepoint", "Forcepoint"],
  ["jetbrains", "JetBrains"],
  ["atlassian", "Atlassian"],
  ["chaos", "Chaos (V-Ray)"],
];

export default async function AdminLicensesPage() {
  await requireUser();
  const [products, settings] = await Promise.all([
    safe(() => db.softwareProduct.findMany({ orderBy: [{ vendorSlug: "asc" }, { order: "asc" }, { name: "asc" }] }), []),
    readPricingSettings(),
  ]);
  const unpriced = products.filter((p) => p.active && !priceProduct(p, settings, { vendorSlug: p.vendorSlug })).length;

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Лицензийн үнэ (SKU)"
        description="Дистрибьюторын өртөг × ханш × (1 + ашиг) × (1 + татварын нэмэгдэл) — сайт дээр шууд үнэ, онлайн захиалга, автомат үнийн санал болно."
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
          <span className="font-medium" title="Дистрибьюторын үнэд НӨАТ ороогүй бол 10 гэж тавина (НӨАТ төлөгч биш тул зардал болно). MONT-ын үнэ НӨАТ-тэй ирдэг тул 0.">Татварын нэмэгдэл %</span>
          <Input name="vatPct" type="number" step="0.1" defaultValue={settings.vatPct} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Бөөрөнхийлөх (₮)</span>
          <Input name="roundTo" type="number" defaultValue={settings.roundTo} />
        </label>
        <Button type="submit" variant="gradient">Хадгалах</Button>

        <div className="sm:col-span-6 border-t border-white/10 pt-4">
          <div className="mb-2 text-sm font-medium">Үйлдвэрлэгч тус бүрийн ашиг %</div>
          <p className="mb-3 text-xs text-muted-foreground">
            Хоосон бол ерөнхий ашиг үйлчилнэ. SKU дээр тусдаа ашиг тавьсан бол тэр нь давамгайлна.
          </p>
          <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {VENDOR_MARGIN_SLUGS.map(([slug, name]) => (
              <label key={slug} className="flex flex-col gap-1 text-xs">
                <span className="text-muted-foreground">{name}</span>
                <Input name={`vm_${slug}`} type="number" step="0.5" defaultValue={settings.vendorMargins[slug] ?? ""} placeholder={String(settings.marginPct)} />
              </label>
            ))}
          </div>
        </div>
        <div className="sm:col-span-6 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">Бөөний ашиг % (тендер, том захиалга)</span>
            <Input name="bulkMarginPct" type="number" step="0.5" defaultValue={settings.bulkMarginPct} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">…нэг мөрөнд хэдээс дээш лицензэд</span>
            <Input name="bulkSeats" type="number" defaultValue={settings.bulkSeats} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">Нэг үнийн саналын доод ашиг (₮, татварын нэмэгдэлгүй)</span>
            <Input name="minProfitMnt" type="number" step="5000" defaultValue={settings.minProfitMnt} />
          </label>
          <p className="text-xs text-muted-foreground sm:col-span-3">
            Бөөний ашиг ба доод ашиг нь дистрибьюторын үнээр гаргах үнийн саналд үйлчилнэ. Сайт дээр шууд харагдах үнэд зөвхөн
            үйлдвэрлэгчийн ашиг орно — харуулсан үнэ, төлөх үнэ үргэлж ижил байна.
          </p>
        </div>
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
              const price = priceProduct(p, settings, { vendorSlug: p.vendorSlug });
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
                    {p.priceMntOverride ? "тогтмол" : `${marginFor(p, settings, { vendorSlug: p.vendorSlug })}%`}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {price ? formatMnt(price.unitMnt) : <span className="text-amber-300">—</span>}
                    {price &&
                      (() => {
                        const c = checkAgainstList({
                          name: p.edition ? `${p.name} ${p.edition}` : p.name,
                          vendor: p.vendorSlug,
                          termMonths: p.termMonths,
                          unitMnt: price.unitMnt,
                          costMnt: price.costMnt,
                          usdRate: settings.usdRate,
                          taxPct: LIST_TAX_PCT,
                        });
                        if (!c) return null;
                        return (
                          <div
                            title={listCheckMessage(c) ?? ""}
                            className={`text-xs font-normal ${c.status === "over" ? "text-red-400" : c.status === "thin" ? "text-amber-300" : "text-emerald-400"}`}
                          >
                            {c.status === "over" ? `албан үнээс +${c.overPct}%` : c.status === "thin" ? "ашиг бага" : "албан үнээс доош"}
                          </div>
                        );
                      })()}
                  </td>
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

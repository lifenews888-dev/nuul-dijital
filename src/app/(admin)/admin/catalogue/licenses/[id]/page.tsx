import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { LicenseProductForm } from "@/components/admin/forms/license-product-form";
import { getSoftwareCatalogue } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function EditLicenseProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const [product, { vendors }] = await Promise.all([
    safe(() => db.softwareProduct.findUnique({ where: { id } }), null),
    getSoftwareCatalogue(),
  ]);
  if (!product) notFound();
  return (
    <div>
      <AdminHeader title={`${product.name}${product.edition ? ` ${product.edition}` : ""}`} description={product.sku} />
      <LicenseProductForm product={product} vendors={vendors.map((v) => ({ slug: v.slug, name: v.name }))} />
    </div>
  );
}

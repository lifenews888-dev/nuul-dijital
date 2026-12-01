import { requireUser } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { LicenseProductForm } from "@/components/admin/forms/license-product-form";
import { getSoftwareCatalogue } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function NewLicenseProductPage() {
  await requireUser();
  const { vendors } = await getSoftwareCatalogue();
  return (
    <div>
      <AdminHeader title="Шинэ лиценз SKU" />
      <LicenseProductForm vendors={vendors.map((v) => ({ slug: v.slug, name: v.name }))} />
    </div>
  );
}

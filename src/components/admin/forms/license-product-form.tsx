import { saveLicenseProduct } from "@/app/(admin)/admin/catalogue/actions";
import { TextField, TextAreaField, CheckboxField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { ImageField } from "@/components/admin/image-field";

type Product = {
  id: string;
  sku: string;
  vendorSlug: string;
  name: string;
  edition: string | null;
  description: string | null;
  image: string | null;
  termMonths: number;
  costPrice: number | null;
  costCurrency: string;
  marginPct: number | null;
  priceMntOverride: number | null;
  minSeats: number;
  maxSeats: number;
  instantBuy: boolean;
  featured: boolean;
  order: number;
  active: boolean;
};

const SELECT_CLASS =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-foreground outline-none transition-colors focus:border-accent";

export function LicenseProductForm({
  product,
  vendors,
}: {
  product?: Product;
  vendors: { slug: string; name: string }[];
}) {
  return (
    <form action={saveLicenseProduct} className="max-w-3xl">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="name" label="Бүтээгдэхүүний нэр" defaultValue={product?.name} required placeholder="Microsoft 365" />
          <TextField name="edition" label="Хувилбар" defaultValue={product?.edition ?? ""} placeholder="Business Standard" />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField name="sku" label="SKU (давтагдашгүй код)" defaultValue={product?.sku} required placeholder="m365-bstd-annual" />
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground/90">
              Үйлдвэрлэгч <span className="text-accent">*</span>
            </span>
            <select name="vendorSlug" defaultValue={product?.vendorSlug ?? vendors[0]?.slug} className={SELECT_CLASS} required>
              {vendors.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground/90">Хугацаа</span>
            <select name="termMonths" defaultValue={String(product?.termMonths ?? 12)} className={SELECT_CLASS}>
              <option value="12">1 жил</option>
              <option value="1">1 сар</option>
              <option value="24">2 жил</option>
              <option value="36">3 жил</option>
            </select>
          </label>
        </div>
        <TextAreaField
          name="description"
          label="Товч тайлбар"
          defaultValue={product?.description ?? ""}
          rows={2}
          hint="Сонголтын дор харагдана — юу багтдагийг 1 өгүүлбэрээр"
        />

        <ImageField
          name="image"
          label="Бүтээгдэхүүний зураг"
          defaultValue={product?.image ?? ""}
          hint="Хайрцаг, дэлгэцийн зураг — JPG, PNG, 4MB хүртэл. Үйлдвэрлэгчийн зөвшөөрөлтэй зураг ашиглана уу."
        />

        <fieldset className="grid gap-5 rounded-2xl border border-white/10 p-5 sm:grid-cols-3">
          <legend className="px-2 text-sm font-semibold">Үнэ (нэг хэрэглэгч, нэг хугацаа)</legend>
          <TextField name="costPrice" label="Дистрибьюторын өртөг" type="number" defaultValue={product?.costPrice ?? ""} placeholder="12.50" />
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground/90">Валют</span>
            <select name="costCurrency" defaultValue={product?.costCurrency ?? "USD"} className={SELECT_CLASS}>
              <option value="USD">USD</option>
              <option value="MNT">MNT (₮)</option>
            </select>
          </label>
          <TextField name="marginPct" label="Ашиг % (хоосон = ерөнхий)" type="number" defaultValue={product?.marginPct ?? ""} />
          <div className="sm:col-span-3">
            <TextField
              name="priceMntOverride"
              label="Тогтмол үнэ ₮ (НӨАТ орсон) — бөглөвөл томьёог үл тооно"
              type="number"
              defaultValue={product?.priceMntOverride ?? ""}
            />
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-3">
          <TextField name="minSeats" label="Хамгийн бага тоо" type="number" defaultValue={product?.minSeats ?? 1} />
          <TextField name="maxSeats" label="Хамгийн их тоо" type="number" defaultValue={product?.maxSeats ?? 1000} />
          <TextField name="order" label="Дараалал" type="number" defaultValue={product?.order ?? 0} />
        </div>

        <div className="flex flex-wrap gap-6">
          <CheckboxField name="instantBuy" label="Шууд худалдан авах боломжтой" defaultChecked={product ? product.instantBuy : true} />
          <CheckboxField name="featured" label="Онцлох (анхдагчаар сонгогдоно)" defaultChecked={product?.featured} />
          <CheckboxField name="active" label="Идэвхтэй" defaultChecked={product ? product.active : true} />
        </div>

        <div>
          <Button type="submit" variant="gradient" size="lg">
            {product ? "Хадгалах" : "Үүсгэх"}
          </Button>
        </div>
      </div>
    </form>
  );
}

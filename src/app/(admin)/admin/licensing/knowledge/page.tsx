import { requireUser } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { LicenseKnowledgeView } from "@/components/licensing/license-knowledge-view";

export const dynamic = "force-dynamic";

/** Internal reference: licence types, channels, vendor rules, how to choose. */
export default async function LicenseKnowledgePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireUser();
  const { q = "" } = await searchParams;
  return (
    <div>
      <AdminHeader
        title="Лицензийн мэдлэгийн сан"
        description="Лицензийн төрөл, суваг, загвар, үйлдвэрлэгчийн онцлог, түгээмэл алдаа. Ижил мэдээллийг сайтын /software/guide хуудас болон AI туслах ашигладаг."
      />
      <form className="mb-8">
        <input
          name="q"
          defaultValue={q}
          placeholder="Хайх: OEM, E3, GGWA, CAL, байнгын…"
          className="h-11 w-full max-w-md rounded-xl border border-fg/10 bg-fg/[0.03] px-4 text-sm outline-none focus:border-accent"
        />
      </form>
      <LicenseKnowledgeView audience="admin" q={q} />
    </div>
  );
}

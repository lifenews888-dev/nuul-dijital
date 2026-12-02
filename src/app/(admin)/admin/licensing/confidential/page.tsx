import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { CONFIDENTIAL_POLICY, CONFIDENTIAL_RULES, CONFIDENTIAL_SCOPE } from "@/data/confidentiality";

export const dynamic = "force-dynamic";

/** Company confidential policy on customer information. Internal. */
export default async function ConfidentialPolicyPage() {
  await requireUser();
  return (
    <div className="max-w-3xl">
      <AdminHeader
        title={CONFIDENTIAL_POLICY.title}
        description={`Нүүл Дижитал ХХК-ийн дотоод журам · ${CONFIDENTIAL_POLICY.adopted}-нээс мөрдөнө · хариуцагч: ${CONFIDENTIAL_POLICY.owner}`}
      />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.04] p-5 text-sm">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
        <p>{CONFIDENTIAL_POLICY.purpose}</p>
      </div>

      <section className="mb-6 rounded-2xl border border-white/10 bg-card p-5">
        <h2 className="font-semibold">Байгууллагын нууцад хамаарах мэдээлэл</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {CONFIDENTIAL_SCOPE.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        {CONFIDENTIAL_RULES.map((r, i) => (
          <div key={r.title} className="rounded-2xl border border-white/10 bg-card p-5">
            <h3 className="font-semibold">
              {i + 1}. {r.title}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{r.text}</p>
          </div>
        ))}
      </section>

      <p className="mt-6 text-xs text-muted-foreground">
        Үнийн хүсэлт бүр дээр «Байгууллагын нууц — MONT-д харагдах эцсийн хэрэглэгч» хэсэг MONT юу харж байгааг харуулна.{" "}
        <Link href="/admin/software-quotes" className="text-accent hover:underline">Үнийн хүсэлтүүд →</Link>
      </p>
    </div>
  );
}

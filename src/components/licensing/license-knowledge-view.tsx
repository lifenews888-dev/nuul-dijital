import { AlertTriangle, Lightbulb } from "lucide-react";
import { CHOOSING_STEPS, LICENSE_KNOWLEDGE, VENDOR_NOTES } from "@/data/license-knowledge";
import { cn } from "@/lib/utils";

/**
 * Licence knowledge base, rendered for the admin reference or the public
 * buyer's guide (public hides internal-only entries).
 */
export function LicenseKnowledgeView({ audience, q = "" }: { audience: "admin" | "public"; q?: string }) {
  const needle = q.trim().toLowerCase();
  const groups = LICENSE_KNOWLEDGE.map((g) => ({
    ...g,
    entries: g.entries.filter(
      (e) =>
        (audience === "admin" || e.public) &&
        (!needle ||
          [e.term, e.mn, e.short, e.detail, e.example ?? "", ...(e.pitfalls ?? [])].join(" ").toLowerCase().includes(needle))
    ),
  })).filter((g) => g.entries.length);

  return (
    <div className="space-y-14">
      <section>
        <h2 className="text-2xl font-light tracking-[-0.03em]">Зөв лиценз сонгох 5 асуулт</h2>
        <ol className="mt-5 grid gap-3 md:grid-cols-2">
          {CHOOSING_STEPS.map((s, i) => (
            <li key={s} className="flex gap-3 rounded-2xl border border-fg/10 bg-card p-4 text-sm leading-relaxed">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs text-accent">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      {groups.map((g) => (
        <section key={g.id} id={g.id}>
          <h2 className="text-2xl font-light tracking-[-0.03em]">{g.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{g.intro}</p>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {g.entries.map((e) => (
              <article key={e.id} id={e.id} className="rounded-2xl border border-fg/10 bg-card p-5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-lg font-medium">{e.mn}</h3>
                  <span className="font-mono text-xs text-muted-foreground">{e.term}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-foreground/90">{e.short}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{e.detail}</p>
                {e.example && (
                  <p className="mt-3 flex gap-2 rounded-xl bg-accent/[0.06] p-3 text-sm">
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
                    <span>{e.example}</span>
                  </p>
                )}
                {e.pitfalls?.map((p) => (
                  <p key={p} className="mt-2 flex gap-2 text-sm text-warning">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <span>{p}</span>
                  </p>
                ))}
              </article>
            ))}
          </div>
        </section>
      ))}

      {!needle && (
        <section>
          <h2 className="text-2xl font-light tracking-[-0.03em]">Үйлдвэрлэгч тус бүрийн онцлог</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {VENDOR_NOTES.map((v) => (
              <div key={v.vendor} className={cn("rounded-2xl border border-fg/10 bg-card p-5")}>
                <h3 className="text-lg font-medium">{v.vendor}</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {v.notes.map((n) => (
                    <li key={n}>• {n}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {needle && groups.length === 0 && <p className="text-sm text-muted-foreground">«{q}» олдсонгүй.</p>}
    </div>
  );
}

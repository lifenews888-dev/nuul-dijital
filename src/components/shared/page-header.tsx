import { GradientMesh } from "./gradient-mesh";
import { Reveal } from "@/components/motion/reveal";
import { MaskRise } from "@/components/motion/mask-rise";

/**
 * Inner-page header, in the same language as the home hero: a faint still of
 * the hero film behind, a light, large headline lifted out of a mask, and the
 * copy rising after it.
 */
export function PageHeader({
  label,
  title,
  description,
}: {
  label?: string;
  title: React.ReactNode;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden pb-12 pt-36 lg:pt-44">
      <GradientMesh />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-[0.35] [mask-image:linear-gradient(to_bottom,black,transparent)]">
        <img src="/media/hero-dark-sm.webp" alt="" className="hidden size-full object-cover dark:block" />
        <img src="/media/hero-light-sm.webp" alt="" className="size-full object-cover dark:hidden" />
      </div>
      <div className="container-wide relative">
        <div className="max-w-5xl">
          {label && (
            <Reveal>
              <span className="section-label">
                <span className="size-1.5 rounded-full bg-accent" />
                {label}
              </span>
            </Reveal>
          )}
          <h1 className="mt-6 text-display-xl font-light tracking-[-0.035em]">
            <MaskRise delay={0.05}>{title}</MaskRise>
          </h1>
          {description && (
            <Reveal delay={0.25}>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{description}</p>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

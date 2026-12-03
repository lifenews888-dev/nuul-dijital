import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";
import { MaskRise } from "@/components/motion/mask-rise";

type SectionHeadingProps = {
  label?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  /** Use "h1" when the section is the page's main heading. */
  as?: "h1" | "h2";
};

export function SectionHeading({
  label,
  title,
  description,
  align = "left",
  className,
  as: Tag = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className
      )}
    >
      {label && (
        <Reveal>
          <span className="section-label">
            <span className="size-1.5 rounded-full bg-accent" />
            {label}
          </span>
        </Reveal>
      )}
      <Tag className="max-w-3xl text-display-lg font-light tracking-[-0.035em] text-foreground">
        <MaskRise inView delay={0.05}>{title}</MaskRise>
      </Tag>
      {description && (
        <Reveal delay={0.1}>
          <p
            className={cn(
              "max-w-2xl text-lg leading-relaxed text-muted-foreground",
              align === "center" && "mx-auto"
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}

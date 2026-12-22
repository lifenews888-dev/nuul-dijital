import { BadgeCheck, FileCheck2, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { OFFICIAL_PATH } from "@/data/official-licence";

/**
 * Why a buyer can trust us with a licence purchase — stated only as far as it
 * is true. Nuul Digital is an authorised member of the Microsoft AI Cloud
 * Partner Program (verification approved Dec 2026), an Adobe Certified Reseller
 * (Adobe Partner Connection, approved Dec 21, 2026) and buys through an official
 * distributor under a signed partner agreement. Do not add vendor logos or a
 * "Gold/Solutions partner" style claim until the matching programme says so.
 */
const ITEMS = [
  {
    icon: BadgeCheck,
    title: "Microsoft AI Cloud Partner Program",
    desc: "Баталгаажсан түнш байгууллага",
  },
  {
    icon: BadgeCheck,
    title: "Adobe Certified Reseller",
    desc: "Adobe-ын баталгаажсан борлуулагч",
  },
  {
    icon: ShieldCheck,
    title: "Албан ёсны дистрибьютор",
    desc: "Түншийн гэрээтэй, жинхэнэ лиценз",
  },
  {
    icon: FileCheck2,
    title: "И-баримт, гэрээ",
    desc: "Төгрөгөөр, байгууллагын нэр дээр",
  },
  {
    icon: Zap,
    title: "Шууд үнэ, онлайн төлбөр",
    desc: "QPay эсвэл банкны шилжүүлэг",
  },
];

export function TrustStrip({ className, link = true }: { className?: string; link?: boolean }) {
  return (
    <div className={className}>
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {ITEMS.map(({ icon: Icon, title, desc }) => (
        <li key={title} className="flex items-start gap-3 rounded-2xl border border-fg/10 bg-card px-4 py-3.5">
          <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-sm font-semibold leading-snug">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        </li>
      ))}
    </ul>
    {link && (
      <Link href={OFFICIAL_PATH} className="mt-3 inline-block text-sm text-accent hover:underline">
        Албан ёсны лиценз хямд түлхүүрээс юугаараа ялгаатай вэ? →
      </Link>
    )}
    </div>
  );
}

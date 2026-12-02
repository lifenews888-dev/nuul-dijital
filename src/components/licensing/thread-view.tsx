import { isPriceEntry, type ThreadMsg } from "@/lib/licensing/rfq-thread";
import { cn } from "@/lib/utils";

type Party = "customer" | "distributor" | "nuul";
type Perspective = "admin" | "distributor";

/** One colour per party, the same everywhere the thread is shown. */
const STYLE: Record<Party | "price", { card: string; chip: string; dot: string }> = {
  customer: { card: "border-sky-400/40 bg-sky-500/[0.08]", chip: "bg-sky-500/20 text-sky-300", dot: "bg-sky-400" },
  distributor: { card: "border-amber-400/40 bg-amber-500/[0.08]", chip: "bg-amber-500/20 text-amber-300", dot: "bg-amber-400" },
  nuul: { card: "border-emerald-400/40 bg-emerald-500/[0.08]", chip: "bg-emerald-500/20 text-emerald-300", dot: "bg-emerald-400" },
  price: { card: "border-violet-400/50 bg-violet-500/[0.10]", chip: "bg-violet-500/25 text-violet-200", dot: "bg-violet-400" },
};

const NAMES: Record<Perspective, Record<Party, string>> = {
  admin: { customer: "Харилцагч", distributor: "MONT", nuul: "Нүүл (бид)" },
  distributor: { customer: "Эцсийн хэрэглэгч", distributor: "Та (MONT)", nuul: "Нүүл Дижитал" },
};

/** Who a message was meant for when the thread did not record it. */
function recipient(m: ThreadMsg): Party {
  if (m.to) return m.to;
  if (isPriceEntry(m)) return "nuul";
  if (m.from === "customer") return "distributor";
  if (m.from === "distributor") return "customer";
  return "customer";
}

/** "12/02 12:37" in Ulaanbaatar time. */
function stamp(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 8 * 3600_000);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

export function ThreadLegend({ perspective = "admin" }: { perspective?: Perspective }) {
  const n = NAMES[perspective];
  const items: [keyof typeof STYLE, string][] = [
    ["customer", n.customer],
    ["distributor", n.distributor],
    ["nuul", n.nuul],
    ["price", "Үнэ оруулсан"],
  ];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(([k, label]) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-full", STYLE[k].dot)} />
          {label}
        </span>
      ))}
    </div>
  );
}

/**
 * The buyer ↔ MONT ↔ Nuul conversation, oldest first. Each party has its own
 * colour, our own messages sit on the right, and every card says who wrote to whom.
 */
export function ThreadView({ thread, perspective = "admin" }: { thread: ThreadMsg[]; perspective?: Perspective }) {
  const n = NAMES[perspective];
  const mine: Party = perspective === "admin" ? "nuul" : "distributor";
  return (
    <div className="space-y-3">
      {thread.map((m, i) => {
        const isPrice = isPriceEntry(m);
        const s = STYLE[isPrice ? "price" : m.from];
        const to = recipient(m);
        const own = m.from === mine;
        return (
          <div key={i} className={cn("flex", own ? "justify-end" : "justify-start")}>
            <div className={cn("w-full max-w-[88%] rounded-2xl border p-3 text-sm", s.card, own ? "rounded-tr-sm" : "rounded-tl-sm")}>
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                <span className={cn("rounded-full px-2 py-0.5 font-semibold", STYLE[m.from].chip)}>{n[m.from]}</span>
                <span className="text-muted-foreground">→</span>
                <span className={cn("rounded-full px-2 py-0.5 font-medium", STYLE[to].chip)}>{n[to]}</span>
                {isPrice && <span className={cn("rounded-full px-2 py-0.5 font-semibold", STYLE.price.chip)}>💰 Үнэ оруулсан</span>}
                <span className="ml-auto tabular-nums text-muted-foreground">{stamp(m.at)}</span>
              </div>
              <div className="whitespace-pre-line leading-relaxed">{m.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

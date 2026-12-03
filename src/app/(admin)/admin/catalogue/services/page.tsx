import Link from "next/link";
import { Pencil } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser, safe } from "@/lib/admin";
import { deleteService } from "@/app/(admin)/admin/catalogue/actions";
import { AdminHeader, EmptyState } from "@/components/admin/ui";
import Image from "next/image";
import { serviceImage } from "@/lib/service-media";
import { groupByLine, PLATFORMS, serviceMeta } from "@/data/service-lines";
import { DeleteButton } from "@/components/admin/delete-button";
import { RegistryIcon } from "@/components/shared/registry-icon";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminServicesCataloguePage() {
  await requireUser();
  const services = await safe(
    () => db.service.findMany({ orderBy: { order: "asc" } }),
    [] as Awaited<ReturnType<typeof db.service.findMany>>
  );

  return (
    <div>
      <AdminHeader
        title="Үйлчилгээнүүд"
        description="Үйлчилгээ 4 чиглэлээр бүлэглэгдэнэ. Зураг оруулаагүй бол анхны зураг, үнэ оруулаагүй бол «-аас эхлэх» үнэ сайтад гарна. Чиглэл, платформыг src/data/service-lines.ts-д тохируулна."
        newHref="/admin/catalogue/services/new"
      />
      {services.length === 0 ? (
        <EmptyState message="Үйлчилгээ нэмээгүй байна — сайт одоогоор кодод суулгасан жагсаалтыг харуулж байна." />
      ) : (
        <div className="space-y-10">
          {groupByLine(services).map(({ line, items }) => (
            <section key={line.id}>
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-semibold">
                  {line.title} <span className="ml-2 text-sm font-normal text-muted-foreground">{line.tagline}</span>
                </h2>
                <span className="text-xs text-muted-foreground">{items.length} үйлчилгээ</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((s) => {
                  const img = serviceImage(s, "sm");
                  const meta = serviceMeta(s.slug);
                  const media = [s.image && "өөрийн зураг", s.gallery.length && `цомог ${s.gallery.length}`, s.videoUrl && "видео"]
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <article key={s.id} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-card">
                      <div className="relative aspect-[16/9] bg-[#0a1430]">
                        {img && <Image src={img} alt="" fill sizes="400px" className="object-cover" />}
                        <div className="absolute left-3 top-3">
                          {s.active ? <Badge variant="accent">Идэвхтэй</Badge> : <Badge>Нуусан</Badge>}
                        </div>
                        {!s.image && img && (
                          <span className="absolute bottom-2 right-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white/70">
                            анхны зураг
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-center gap-2">
                          <span className="flex size-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                            <RegistryIcon name={s.icon} className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{s.title}</div>
                            <div className="font-mono text-[11px] text-muted-foreground">/{s.slug}</div>
                          </div>
                        </div>
                        {meta.platforms.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {meta.platforms.map((p) => (
                              <span key={p} className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                {PLATFORMS[p].name}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="mt-auto flex items-end justify-between gap-2 pt-4 text-sm">
                          <div>
                            <div>
                              {s.priceMnt
                                ? `${s.priceMnt.toLocaleString("mn-MN")}₮`
                                : meta.fromMnt
                                  ? `${meta.fromMnt.toLocaleString("mn-MN")}₮-аас`
                                  : "Үнийн санал"}
                            </div>
                            <div className="text-[11px] text-muted-foreground">{media || "медиа оруулаагүй"}</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Link
                              href={`/admin/catalogue/services/${s.id}`}
                              aria-label="Засах"
                              className="flex size-8 items-center justify-center rounded-lg border border-white/10 hover:border-white/25"
                            >
                              <Pencil className="size-3.5" />
                            </Link>
                            <DeleteButton action={deleteService} id={s.id} />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

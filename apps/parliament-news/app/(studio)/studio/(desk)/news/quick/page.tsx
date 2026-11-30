import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireStudio } from "../../../../../../lib/studio-session";
import { studioCategories } from "../../../../../../lib/studio-post";
import { canCreate, canSetStatusManually } from "../../../../../../lib/permissions";
import { ubToday } from "../../../../../../lib/format";
import { QuickPost } from "../../../../../../components/studio/editor/quick-post";

export const metadata: Metadata = { title: "Хурдан нийтлэл" };

/**
 * ХУРДАН НИЙТЛЭЛ — видео эсвэл богино текст, нэг дэлгэцээр.
 *
 * Бүтэн редактор нь арван хэсэгтэй; видео тавих хүн тэр бүгдийг алгасан
 * гүйлгэх шаардлагатай болдог. Чуулганы бичлэгийг хэдэн минутын дотор
 * гаргах шаардлага байдаг тул энэ нь жинхэнэ саад байв.
 */
export default async function QuickPostPage() {
  const { actor, tenantId } = await requireStudio();
  if (!canCreate(actor)) redirect("/studio/news");

  const categories = await studioCategories(tenantId);

  return (
    <>
      <h1 className="mb-1 font-head text-[26px] font-bold leading-tight tracking-tight md:text-[30px]">
        Хурдан нийтлэл
      </h1>
      <p className="mb-4 font-head text-[13px] text-muted">
        Видео бол холбоос, текст бол хэдэн догол мөр. Дараа нь бүтэн редактороос засаж болно.
      </p>

      <QuickPost
        categories={categories}
        today={ubToday().toISOString().slice(0, 10)}
        canPublish={canSetStatusManually(actor)}
      />
    </>
  );
}

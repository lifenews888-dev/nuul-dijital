import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireStudio } from "../../../../../../lib/studio-session";
import { studioCategories } from "../../../../../../lib/studio-post";
import { canCreate, canSetStatusManually } from "../../../../../../lib/permissions";
import { ubToday } from "../../../../../../lib/format";
import { QuickVideo } from "../../../../../../components/studio/editor/quick-video";

export const metadata: Metadata = { title: "Хурдан видео" };

/**
 * ХУРДАН ВИДЕО — гарчиг, холбоос хоёроор мэдээ гаргана.
 *
 * Бүтэн редактор нь арван хэсэгтэй; видео тавих хүн тэр бүгдийг алгасан
 * гүйлгэх шаардлагатай болдог. Чуулганы бичлэгийг хэдэн минутын дотор
 * гаргах шаардлага байдаг тул энэ нь жинхэнэ саад байв.
 */
export default async function QuickVideoPage() {
  const { actor, tenantId } = await requireStudio();
  if (!canCreate(actor)) redirect("/studio/news");

  const categories = await studioCategories(tenantId);

  return (
    <>
      <h1 className="mb-1 font-head text-[26px] font-bold leading-tight tracking-tight md:text-[30px]">
        Хурдан видео
      </h1>
      <p className="mb-4 font-head text-[13px] text-muted">
        Холбоос, гарчиг — бусад нь сонголттой. Дараа нь бүтэн редактороос засаж болно.
      </p>

      <QuickVideo
        categories={categories}
        today={ubToday().toISOString().slice(0, 10)}
        canPublish={canSetStatusManually(actor)}
      />
    </>
  );
}

import type { Metadata } from "next";
import { requireStudio } from "../../../../../lib/studio-session";
import { userAvatar, memberProfileOf } from "../../../../../lib/studio-admin";
import { AccountForm } from "../../../../../components/studio/admin/account-form";

export const metadata: Metadata = { title: "Миний бүртгэл" };

/**
 * МИНИЙ БҮРТГЭЛ — үүргээс үл хамааран аливаа гишүүнд нээлттэй.
 *
 * Студид нууц үг солих боломж урьд нь БАЙГААГҮЙ: мартсан эсвэл
 * алдагдсан нууц үгийг зөвхөн серверийн терминалаас сэргээдэг байв.
 * Өдөр бүр ажилладаг сэтгүүлчид энэ нь хүрэх боломжгүй зам.
 */
export default async function AccountPage() {
  const { actor, tenantId, name, email } = await requireStudio();
  const [image, profile] = await Promise.all([
    userAvatar(actor.userId),
    memberProfileOf(tenantId, actor.userId),
  ]);

  return (
    <>
      <h1 className="mb-4 font-head text-[26px] font-bold leading-tight tracking-tight md:text-[30px]">
        Миний бүртгэл
      </h1>
      <AccountForm email={email} name={name} image={image} profile={profile} />
    </>
  );
}

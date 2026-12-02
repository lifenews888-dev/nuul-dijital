import { requireUser } from "@/lib/admin";
import { getBankSettings } from "@/lib/domains/bank-settings";
import { getLogoUrl, getVercelConfig } from "@/lib/settings";
import { getCompanyProfile } from "@/lib/company-profile";
import { AdminHeader } from "@/components/admin/ui";
import { BankSettingsForm } from "@/components/admin/bank-settings";
import { CompanyProfileForm } from "@/components/admin/company-settings";
import { LogoSettings } from "@/components/admin/logo-settings";
import { VercelSettings } from "@/components/admin/vercel-settings";
import { NotifySettingsForm } from "@/components/admin/notify-settings";
import { db } from "@/lib/db";
import { NOTIFY_EMAILS_KEY, defaultAdminRecipients, parseEmailList } from "@/lib/notify-recipients";
import { digestEnabled } from "@/lib/admin-digest";
import { readBrandSettingsForAdmin } from "@/lib/brand-settings";
import { BrandSettingsForm } from "@/components/admin/brand-settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireUser();
  const [logoUrl, vercel, bank, company, notifyRow, digestOn, brand] = await Promise.all([
    getLogoUrl(),
    getVercelConfig(),
    getBankSettings(),
    getCompanyProfile(),
    process.env.DATABASE_URL
      ? db.siteSetting.findUnique({ where: { key: NOTIFY_EMAILS_KEY } }).catch(() => null)
      : Promise.resolve(null),
    digestEnabled(),
    readBrandSettingsForAdmin(),
  ]);
  return (
    <div className="space-y-8">
      <AdminHeader title="Тохиргоо" description="Мэдэгдэл, лого, компанийн мэдээлэл, банк, сошиал холбоос, Vercel зэрэг ерөнхий тохиргоо." />
      <NotifySettingsForm saved={parseEmailList(notifyRow?.value)} fallback={defaultAdminRecipients()} digestOn={digestOn} />
      <LogoSettings current={logoUrl} />
      <CompanyProfileForm initial={company} />
      <BrandSettingsForm social={brand.social} platforms={brand.platforms} />
      <BankSettingsForm initial={bank} />
      <VercelSettings configured={Boolean(vercel.token)} teamId={vercel.teamId} />
    </div>
  );
}

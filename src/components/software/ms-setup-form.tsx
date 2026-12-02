"use client";

import { useState } from "react";
import { AlertCircle, Check, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SELECT =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-foreground outline-none focus:border-accent";
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Initial = {
  has: "" | "YES" | "NO";
  domain: string;
  tenantId: string;
  adminEmail: string;
  azureOwners: string;
  address: string;
  city: string;
  postalCode: string;
};

/** Microsoft activation details, from the link in our letter. */
export function MsSetupForm({
  token,
  azure,
  initial,
  mcaAccepted,
  mcaUrl,
  needReg = false,
}: {
  needReg?: boolean;
  token: string;
  azure: boolean;
  initial: Initial;
  mcaAccepted: string | null;
  mcaUrl: string;
}) {
  const [f, setF] = useState(initial);
  const [mca, setMca] = useState(false);
  const [reg, setReg] = useState("");
  const [acc, setAcc] = useState({ firstName: "", lastName: "", title: "", email: "", phone: "" });
  const setA = (k: keyof typeof acc) => (e: React.ChangeEvent<HTMLInputElement>) => setAcc((p) => ({ ...p, [k]: e.target.value }));
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof Initial) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const tenantBad = f.tenantId.trim() !== "" && !GUID.test(f.tenantId.trim());

  async function submit() {
    setError("");
    if (!f.has) return setError("Microsoft бүртгэлтэй эсэхээ сонгоно уу.");
    if (!f.domain.trim()) return setError(f.has === "YES" ? "Microsoft-д бүртгэлтэй домэйнээ бичнэ үү." : "Шинэ бүртгэлийн нэрээ бичнэ үү.");
    if (f.has === "YES" && !f.adminEmail.trim()) return setError("Global admin-ий имэйлийг бичнэ үү.");
    if (tenantBad) return setError("Tenant ID буруу хэлбэртэй байна (8-4-4-4-12 тэмдэгт).");
    if (needReg && !/^\d{7}$/.test(reg.trim())) return setError("Байгууллагын регистрийн дугаарыг (7 оронтой) бичнэ үү.");
    if (!f.address.trim() || !f.city.trim() || !f.postalCode.trim()) return setError("Байгууллагын хаяг, хот, шуудангийн кодыг бичнэ үү.");
    if (mca && Object.values(acc).some((v) => !v.trim())) return setError("MCA-г зөвшөөрч буй хүний овог, нэр, албан тушаал, имэйл, утсыг бичнэ үү.");
    setState("loading");
    try {
      const res = await fetch("/api/software-quote/ms-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          has: f.has,
          domain: f.domain.trim(),
          tenantId: f.tenantId.trim() || undefined,
          adminEmail: f.adminEmail.trim(),
          azureOwners: f.azureOwners,
          ...(needReg ? { regNumber: reg.trim() } : {}),
          address: f.address.trim(),
          city: f.city.trim(),
          postalCode: f.postalCode.trim(),
          mcaAccept: mca || undefined,
          ...(mca
            ? {
                mcaFirstName: acc.firstName.trim(),
                mcaLastName: acc.lastName.trim(),
                mcaTitle: acc.title.trim(),
                mcaEmail: acc.email.trim(),
                mcaPhone: acc.phone.trim(),
              }
            : {}),
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setError(j.error === "tenantId" ? "Tenant ID буруу хэлбэртэй байна." : "Илгээж чадсангүй. Дахин оролдох эсвэл бидэн рүү залгана уу.");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setError("Сүлжээний алдаа. Дахин оролдоно уу.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex flex-col items-start gap-3">
        <div className="flex items-center gap-2 text-success">
          <Check className="size-5" /> Хүлээн авлаа. Баярлалаа.
        </div>
        <p className="text-sm text-muted-foreground">
          Бид мэдээллийг шалгаад Global admin-д бүртгэл холбох урилгыг илгээнэ. Асуулт гарвал холбогдоно.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="has">Танай байгууллага Microsoft 365 / Outlook-ийн байгууллагын бүртгэлтэй юу?</Label>
        <select id="has" value={f.has} onChange={set("has")} className={SELECT}>
          <option value="">Сонгох…</option>
          <option value="YES">Тийм — одоо ашиглаж байгаа</option>
          <option value="NO">Үгүй — шинээр үүсгэнэ</option>
        </select>
      </div>

      {f.has === "YES" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="domain">Microsoft-д бүртгэлтэй домэйн</Label>
            <Input id="domain" value={f.domain} onChange={set("domain")} placeholder="company.mn эсвэл company.onmicrosoft.com" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="adminEmail">Global admin-ий имэйл</Label>
            <Input id="adminEmail" type="email" value={f.adminEmail} onChange={set("adminEmail")} placeholder="admin@company.mn" />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="tenantId">Tenant ID</Label>
            <Input id="tenantId" value={f.tenantId} onChange={set("tenantId")} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
            <p className={tenantBad ? "text-xs text-warning" : "text-xs text-muted-foreground"}>
              {tenantBad ? "8-4-4-4-12 тэмдэгттэй код байх ёстой — домэйн нэр биш." : "Мэдэхгүй бол хоосон үлдээж болно — Global admin-тай хамт тодруулна."}
            </p>
          </div>
        </div>
      )}

      {f.has === "NO" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="domain">Шинэ бүртгэлийн нэр</Label>
          <Input id="domain" value={f.domain} onChange={set("domain")} placeholder="company → company.onmicrosoft.com" />
          <p className="text-xs text-muted-foreground">Бүртгэлийг бид үүсгэж, өөрийн домэйнтой (company.mn) холбож өгнө.</p>
        </div>
      )}

      {azure && f.has && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="azureOwners">Azure-ийг удирдах хүн (1–2 имэйл, таслалаар)</Label>
          <Input id="azureOwners" value={f.azureOwners} onChange={set("azureOwners")} placeholder="it@company.mn, cto@company.mn" />
          <p className="text-xs text-muted-foreground">
            Owner эрх авна. Имэйл нь танай Microsoft бүртгэлд холбогдсон домэйн дээрх байх ёстой — эс бөгөөс Azure-аа харахгүй.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {needReg && (
          <div className="flex flex-col gap-1.5 sm:col-span-3">
            <Label htmlFor="regNumber">Байгууллагын регистрийн дугаар</Label>
            <Input id="regNumber" value={reg} onChange={(e) => setReg(e.target.value)} placeholder="1234567" inputMode="numeric" />
          </div>
        )}
        <div className="flex flex-col gap-1.5 sm:col-span-3">
          <Label htmlFor="address">Байгууллагын хаяг</Label>
          <Input id="address" value={f.address} onChange={set("address")} placeholder="Дүүрэг, хороо, гудамж, байр" />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="city">Хот / аймаг</Label>
          <Input id="city" value={f.city} onChange={set("city")} placeholder="Улаанбаатар" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="postalCode">Шуудангийн код</Label>
          <Input id="postalCode" value={f.postalCode} onChange={set("postalCode")} placeholder="14200" />
        </div>
        <p className="text-xs text-muted-foreground sm:col-span-3">Microsoft-д бүртгэгдэх байгууллагын мэдээлэлд заавал шаардлагатай.</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm">
        <div className="font-medium">Microsoft Customer Agreement (MCA)</div>
        {mcaAccepted ? (
          <p className="mt-1 text-success">✓ Зөвшөөрсөн: {mcaAccepted}</p>
        ) : (
          <>
            <p className="mt-1 text-muted-foreground">
              Microsoft лиценз идэвхжүүлэхийн өмнө байгууллага{" "}
              <a href={mcaUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                Microsoft Customer Agreement
              </a>
              -ыг зөвшөөрсөн байх шаардлагатай.
            </p>
            <label className="mt-3 flex items-start gap-2">
              <input type="checkbox" checked={mca} onChange={(e) => setMca(e.target.checked)} className="mt-1" />
              <span>Байгууллагынхаа нэрийн өмнөөс Microsoft Customer Agreement-ыг уншиж зөвшөөрч байна.</span>
            </label>
            {mca && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Input value={acc.lastName} onChange={setA("lastName")} placeholder="Овог" />
                <Input value={acc.firstName} onChange={setA("firstName")} placeholder="Нэр" />
                <Input value={acc.title} onChange={setA("title")} placeholder="Албан тушаал" />
                <Input value={acc.email} onChange={setA("email")} type="email" placeholder="Имэйл" />
                <Input value={acc.phone} onChange={setA("phone")} placeholder="Утас" />
              </div>
            )}
          </>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-warning">
          <AlertCircle className="size-4" /> {error}
        </div>
      )}

      <Button type="button" variant="gradient" onClick={submit} disabled={state === "loading"} className="self-start">
        {state === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Илгээх
      </Button>
    </div>
  );
}

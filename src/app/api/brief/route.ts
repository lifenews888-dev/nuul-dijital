import { NextResponse } from "next/server";
import { briefSchema } from "@/lib/validations";
import { sendEmail, row } from "@/lib/mail";
import { guardMutation } from "@/lib/security";
import { persist } from "@/lib/persist";
import { estimateBrief, budgetFit, formatMnt } from "@/lib/estimate";
import { readEstimateRates } from "@/lib/estimate-rates";
import { briefAutoClarifyOn, sendBriefClarification } from "@/lib/brief-clarify";

const yn = (v: boolean | null | undefined) => (v === true ? "Тийм" : v === false ? "Үгүй" : "—");
const domainLabel: Record<string, string> = {
  HAVE: "Байгаа",
  BUY: "Худалдаж авна",
  SUGGEST: "Санал болгосон нэр",
};

export async function POST(req: Request) {
  const { response } = await guardMutation(req, { key: "brief", limit: 5, windowMs: 60_000 });
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = briefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const d = parsed.data;
    const estimate = estimateBrief(d, await readEstimateRates());
    const fit = budgetFit(estimate, d.budget);

    const brief = await persist((db) =>
      db.projectBrief.create({
        data: {
          estimateMin: estimate.min,
          estimateMax: estimate.max,
          name: d.name,
          phone: d.phone ?? "",
          email: d.email,
          company: d.company,
          location: d.location,
          social: d.social,
          services: d.services,
          projectTypes: d.projectTypes,
          domainStatus: d.domainStatus,
          domainName: d.domainName,
          hosting: d.hosting ?? null,
          hasLogo: d.hasLogo ?? null,
          about: d.about ?? "",
          goal: d.goal ?? "",
          audience: d.audience,
          colors: d.colors,
          pages: d.pages,
          features: d.features,
          needsAuth: d.needsAuth ?? null,
          references: d.references,
          timeline: d.timeline,
          budget: d.budget,
          notes: d.notes,
        },
      })
    );

    if (d.journeyId && brief) {
      await persist(async (db) => {
        await db.$transaction([
          db.domainOrder.updateMany({
            where: { journeyId: d.journeyId },
            data: { projectBriefId: brief.id },
          }),
          db.onboardingJourney.update({
            where: { id: d.journeyId },
            data: { currentStep: "WEBSITE_BRIEF" },
          }),
        ]);
      });
    }

    await sendEmail({
      subject: `Шинэ төслийн бриф — ${d.name}`,
      adminPath: brief ? `/admin/briefs/${brief.id}` : "/admin/briefs",
      replyTo: d.email,
      html: `
        <h2 style="font-family:sans-serif">Шинэ төслийн бриф</h2>
        <p style="font-family:sans-serif;font-size:16px"><strong>Автомат урьдчилсан үнэлгээ:</strong>
          ${formatMnt(estimate.min)} – ${formatMnt(estimate.max)}
          <em style="color:#888">(админд батлуулна)</em><br/>
          <span style="font-size:14px">${fit.message}</span></p>
        <table style="font-family:sans-serif;border-collapse:collapse">
          ${row("Нэр", d.name)}
          ${row("Утас", d.phone)}
          ${row("Имэйл", d.email)}
          ${row("Байгууллага", d.company)}
          ${row("Байршил", d.location)}
          ${row("Сошиал", d.social)}
          ${row("Үйлчилгээ", d.services)}
          ${row("Төслийн төрөл", d.projectTypes)}
          ${row("Домэйн", d.domainStatus ? domainLabel[d.domainStatus] ?? d.domainStatus : undefined)}
          ${row("Домэйн нэр", d.domainName)}
          ${row("Хостинг", yn(d.hosting))}
          ${row("Лого", yn(d.hasLogo))}
          ${row("Танилцуулга", d.about)}
          ${row("Гол зорилго", d.goal)}
          ${row("Зорилтот хэрэглэгч", d.audience)}
          ${row("Өнгөний хослол", d.colors)}
          ${row("Хуудаснууд", d.pages)}
          ${row("Функцууд", d.features)}
          ${row("Бүртгэлийн хэсэг", yn(d.needsAuth))}
          ${row("Лавлагаа сайтууд", d.references)}
          ${row("Хугацаа", d.timeline)}
          ${row("Төсөв", d.budget)}
          ${row("Нэмэлт тэмдэглэл", d.notes)}
        </table>`,
    });

    // The client hears from us at once: the questions this project still
    // needs, or a plain acknowledgement when the brief already says enough.
    if (brief && (await briefAutoClarifyOn().catch(() => true))) {
      await sendBriefClarification(brief.id, { by: "auto", ackIfNone: true }).catch((err) =>
        console.error("[brief] clarify", err)
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[brief]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

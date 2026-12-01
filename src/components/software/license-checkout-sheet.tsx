"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/i18n/navigation";
import { CheckoutAuthGate } from "@/components/orders/checkout-auth-gate";
import { CheckoutConfirmation, CheckoutQPayAction } from "@/components/orders/checkout-confirmation";
import { useCheckoutSession } from "@/hooks/use-checkout-session";
import { BankTransferPanel } from "@/components/payments/bank-transfer-panel";
import { QPayPaymentModal } from "@/components/payments/qpay-payment-modal";
import type { BankSettings } from "@/lib/domains/bank-settings";
import { track } from "@/lib/analytics";
import { formatMnt, termLabel } from "@/lib/licensing/price";
import { cn } from "@/lib/utils";
import { MCA_URL } from "@/lib/licensing/microsoft-terms";

type Props = {
  open: boolean;
  sku: string;
  productName: string;
  seats: number;
  termMonths: number;
  /** Preview only — the server prices the order again. */
  totalMnt: number;
  /** Pay a quotation as quoted instead of a catalogue SKU. */
  quoteToken?: string;
  /** Microsoft terms to show; when set, the MCA box must be ticked. */
  microsoftTerms?: string[];
  onClose: () => void;
};

type OrderOk = {
  orderId: string;
  orderNumber: string;
  totalAmount: number;
  label: string;
  method: "QPAY" | "BANK_TRANSFER";
};

type QPayState = {
  invoiceId: string;
  qrImage: string;
  shortUrl?: string | null;
  deeplinks: Array<{ name: string; description: string; logo: string; link: string }>;
  amount: number;
};

const chip = (active: boolean) =>
  cn(
    "rounded-2xl border px-4 py-3 text-sm font-medium transition-all",
    active
      ? "border-accent bg-accent/15 text-foreground"
      : "border-border bg-muted/60 text-foreground/80 hover:border-accent/30"
  );

const STEPS = [
  { num: 1, label: "Захиалга үүссэн" },
  { num: 2, label: "Төлбөр" },
  { num: 3, label: "Баталгаажсан" },
];

/**
 * Licence checkout — the hosting checkout's flow (sign in, order, QPay or bank
 * transfer) with the fields a licence purchase needs: company and its ТТД for
 * the VAT receipt, instead of a domain.
 */
export function LicenseCheckoutSheet({ open, sku, productName, seats, termMonths, totalMnt, quoteToken, microsoftTerms, onClose }: Props) {
  const needsMca = Boolean(microsoftTerms?.length);
  const titleId = useId();
  const { state: session, user, reload } = useCheckoutSession(open);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [method, setMethod] = useState<"QPAY" | "BANK_TRANSFER">("QPAY");
  const [terms, setTerms] = useState(false);
  const [mca, setMca] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderOk | null>(null);
  const [bank, setBank] = useState<BankSettings | null>(null);
  const [qpay, setQpay] = useState<QPayState | null>(null);
  const [qpayOpen, setQpayOpen] = useState(false);
  const [qpayLoading, setQpayLoading] = useState(false);
  const [qpayError, setQpayError] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (!open) {
      setOrder(null);
      setBank(null);
      setQpay(null);
      setQpayOpen(false);
      setPaid(false);
      setSubmitError(null);
      setErrors({});
      setTerms(false);
      setMca(false);
    }
  }, [open]);

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
  }, [user, name]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !submitting && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, submitting, onClose]);

  const startQPay = useCallback(async (o: OrderOk) => {
    setQpayLoading(true);
    setQpayError(null);
    try {
      const res = await fetch("/api/payments/qpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: o.orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setQpayError(data.message ?? "QPay нэхэмжлэх үүсгэж чадсангүй");
        return;
      }
      setQpay({
        invoiceId: data.invoiceId,
        qrImage: data.qrImage,
        shortUrl: data.shortUrl,
        deeplinks: data.deeplinks ?? [],
        amount: data.amount ?? o.totalAmount,
      });
      setQpayOpen(true);
    } catch {
      setQpayError("QPay нэхэмжлэх үүсгэж чадсангүй");
    } finally {
      setQpayLoading(false);
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Нэрээ оруулна уу";
    if (phone.replace(/[\s-]/g, "").length < 8) next.phone = "Утасны дугаар буруу байна";
    if (!terms) next.terms = "Нөхцөлийг зөвшөөрнө үү";
    if (needsMca && !mca) next.mca = "Microsoft Customer Agreement-ыг зөвшөөрнө үү";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/software/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(quoteToken ? { quoteToken } : { sku, seats }),
          customerName: name.trim(),
          customerPhone: phone.trim(),
          company: company.trim() || undefined,
          regNumber: regNumber.trim() || undefined,
          paymentMethod: method,
          acceptTerms: true,
          ...(needsMca ? { acceptMca: true } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) await reload();
        setSubmitError(data.message ?? "Захиалга үүсгэж чадсангүй");
        return;
      }
      const o: OrderOk = {
        orderId: data.orderId,
        orderNumber: data.orderNumber,
        totalAmount: data.totalAmount,
        label: data.label,
        method,
      };
      setOrder(o);
      track("license_checkout_start", { sku, seats, order_number: o.orderNumber });
      if (method === "BANK_TRANSFER") {
        const b = await fetch("/api/domains/bank-settings").then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (b) setBank(b);
      } else {
        await startQPay(o);
      }
    } catch {
      setSubmitError("Захиалга үүсгэж чадсангүй");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !submitting && onClose()}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col border-l border-border bg-background shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-bold">
                  {order ? (paid ? "Төлбөр амжилттай" : "Захиалга үүслээ") : "Лиценз худалдан авах"}
                </h2>
                <p className="truncate text-sm text-muted-foreground">
                  {productName} × {seats} · {termLabel(termMonths)} · {formatMnt(totalMnt)}
                </p>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Хаах">
                <X className="size-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {order ? (
                <CheckoutConfirmation
                  activeStep={paid ? 3 : 2}
                  title={paid ? "Төлбөр амжилттай" : "Захиалга үүслээ"}
                  body={
                    paid
                      ? "Лицензийг дистрибьютороос захиалж, идэвхжүүлэх мэдээллийг имэйлээр илгээнэ."
                      : "Төлбөрөө төлсний дараа лицензийг идэвхжүүлнэ."
                  }
                  steps={STEPS}
                  details={[
                    { label: "Захиалгын дугаар", value: order.orderNumber, mono: true },
                    { label: "Лиценз", value: order.label },
                    { label: "Нийт", value: formatMnt(order.totalAmount), highlight: true },
                  ]}
                  tips={
                    paid
                      ? ["Баримт, нэхэмжлэх таны бүртгэлийн Төлбөр хэсэгт хадгалагдана.", "Сунгах хугацаа ойртоход автоматаар сануулна."]
                      : ["Төлбөр 24 цагийн дотор хүлээгдэнэ.", "Банкаар шилжүүлэх бол гүйлгээний утгад захиалгын дугаараа бичнэ үү."]
                  }
                  doneLabel="Хаах"
                  onDone={onClose}
                >
                  {!paid && order.method === "BANK_TRANSFER" && bank && (
                    <BankTransferPanel
                      orderNumber={order.orderNumber}
                      domain={order.label}
                      totalAmount={order.totalAmount}
                      bank={bank}
                    />
                  )}
                  {!paid && order.method === "QPAY" && (
                    <CheckoutQPayAction
                      label="QPay-ээр төлөх"
                      loadingLabel="QPay нэхэмжлэх үүсгэж байна…"
                      loading={qpayLoading}
                      error={qpayError}
                      onClick={() => void startQPay(order)}
                    />
                  )}
                </CheckoutConfirmation>
              ) : session === "loading" ? (
                <div className="flex justify-center py-16 text-muted-foreground">
                  <Loader2 className="size-5 animate-spin" />
                </div>
              ) : session === "guest" ? (
                <CheckoutAuthGate onAuthenticated={() => void reload()} />
              ) : (
                <form onSubmit={submit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="lic-name">Нэр</Label>
                    <Input id="lic-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                    {errors.name && <p className="text-xs text-red-400">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lic-email">Имэйл</Label>
                    <Input id="lic-email" value={user?.email ?? ""} readOnly className="bg-muted/80" />
                    <p className="text-xs text-muted-foreground">Лиценз, баримт энэ хаяг руу очно.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lic-phone">Утас</Label>
                    <Input id="lic-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                    {errors.phone && <p className="text-xs text-red-400">{errors.phone}</p>}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
                    <div className="space-y-2">
                      <Label htmlFor="lic-company">Байгууллага</Label>
                      <Input id="lic-company" value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lic-reg">ТТД</Label>
                      <Input id="lic-reg" inputMode="numeric" value={regNumber} onChange={(e) => setRegNumber(e.target.value)} />
                    </div>
                  </div>
                  <p className="-mt-2 text-xs text-muted-foreground">ТТД оруулбал И-баримтыг байгууллагын нэр дээр гаргана.</p>

                  <div className="space-y-2">
                    <span className="text-sm font-medium">Төлбөрийн хэлбэр</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" className={chip(method === "QPAY")} onClick={() => setMethod("QPAY")}>
                        QPay
                      </button>
                      <button type="button" className={chip(method === "BANK_TRANSFER")} onClick={() => setMethod("BANK_TRANSFER")}>
                        Банкны шилжүүлэг
                      </button>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1" />
                    <span>
                      <Link href="/legal/terms" className="text-accent hover:underline">
                        Үйлчилгээний нөхцөл
                      </Link>
                      -ийг зөвшөөрч байна
                    </span>
                  </label>
                  {errors.terms && <p className="text-xs text-red-400">{errors.terms}</p>}
                  {needsMca && (
                    <div className="space-y-2 rounded-2xl border border-border bg-muted/40 p-3">
                      <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                        {microsoftTerms!.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <label className="flex items-start gap-3 text-sm">
                        <input type="checkbox" checked={mca} onChange={(e) => setMca(e.target.checked)} className="mt-1" />
                        <span>
                          Манай байгууллага{" "}
                          <a href={MCA_URL} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                            Microsoft Customer Agreement
                          </a>
                          -ыг зөвшөөрч, дээрх нөхцөлийг ойлгосон
                        </span>
                      </label>
                      {errors.mca && <p className="text-xs text-red-400">{errors.mca}</p>}
                    </div>
                  )}
                  {submitError && (
                    <p className="text-sm text-red-400" role="alert">
                      {submitError}
                    </p>
                  )}

                  <Button type="submit" variant="gradient" className="w-full" disabled={submitting || qpayLoading}>
                    {submitting || qpayLoading ? <Loader2 className="size-4 animate-spin" /> : `Захиалах · ${formatMnt(totalMnt)}`}
                  </Button>
                </form>
              )}
            </div>
          </motion.div>

          {qpay && order && (
            <QPayPaymentModal
              open={qpayOpen}
              onClose={() => setQpayOpen(false)}
              onSuccess={() => {
                setQpayOpen(false);
                setPaid(true);
                track("license_payment_success", { sku, amount: order.totalAmount, order_number: order.orderNumber });
              }}
              invoiceId={qpay.invoiceId}
              qrImage={qpay.qrImage}
              shortUrl={qpay.shortUrl}
              deeplinks={qpay.deeplinks}
              amount={qpay.amount}
              domain={order.label}
              orderNumber={order.orderNumber}
            />
          )}
        </>
      )}
    </AnimatePresence>
  );
}

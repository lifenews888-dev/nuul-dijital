"use client";

import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  adminMarkServiceOrderPaid,
  saveServiceProvisionDetails,
  updateServiceOrderStatus,
} from "@/app/(admin)/admin/services/actions";
import {
  DOMAIN_ORDER_TRANSITIONS,
} from "@/lib/domains/order-status";
import { SERVICE_ORDER_ACTION_LABELS } from "@/lib/services/order-status";
import type { DomainOrderStatus, ServiceType } from "@prisma/client";
import { cn } from "@/lib/utils";
import { MCD_STATUSES, MCD_STATUS_LABEL, reduceWindowEnds, type McdStatus } from "@/data/mcd-guide";

type ProvisionDetails = {
  cpanelUrl?: string;
  cpanelUser?: string;
  mailboxCount?: number;
  licenseKeys?: string;
  tenantDomain?: string;
  licenseNote?: string;
  /** Distributor portal (MCD) bookkeeping — internal, never emailed. */
  mcdSubscriptionId?: string;
  vendorSubscriptionId?: string;
  mcdStatus?: McdStatus;
  mcdActivatedAt?: string;
  license?: {
    productName?: string;
    seats?: number;
    termMonths?: number;
    unitMnt?: number;
    regNumber?: string | null;
  };
};

/** Activation fields for a licence: what the buyer needs to start using it. */
function LicenseFields({ details, prefix }: { details: ProvisionDetails; prefix: string }) {
  return (
    <div className="grid gap-4">
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-tenant`}>Tenant / бүртгэлийн домэйн (Microsoft 365 гэх мэт)</Label>
        <Input
          id={`${prefix}-tenant`}
          name="tenantDomain"
          defaultValue={details.tenantDomain ?? ""}
          placeholder="company.onmicrosoft.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-keys`}>Лицензийн түлхүүр / идэвхжүүлэх мэдээлэл</Label>
        <Textarea id={`${prefix}-keys`} name="licenseKeys" rows={3} defaultValue={details.licenseKeys ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-note`}>Хэрэглэгчид очих тайлбар</Label>
        <Textarea id={`${prefix}-note`} name="licenseNote" rows={2} defaultValue={details.licenseNote ?? ""} />
      </div>
      <fieldset className="grid gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-2">
        <legend className="px-1 text-xs text-muted-foreground">MCD (дотоод — хэрэглэгчид очихгүй)</legend>
        <div className="space-y-1.5">
          <Label htmlFor={`${prefix}-mcdId`}>MCD subscription ID</Label>
          <Input id={`${prefix}-mcdId`} name="mcdSubscriptionId" defaultValue={details.mcdSubscriptionId ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${prefix}-vendorId`}>Вендорын subscription ID</Label>
          <Input id={`${prefix}-vendorId`} name="vendorSubscriptionId" defaultValue={details.vendorSubscriptionId ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${prefix}-mcdStatus`}>MCD статус</Label>
          <select
            id={`${prefix}-mcdStatus`}
            name="mcdStatus"
            defaultValue={details.mcdStatus ?? ""}
            className="h-10 w-full rounded-md border border-border bg-background px-2 text-sm"
          >
            <option value="">—</option>
            {MCD_STATUSES.map((s) => (
              <option key={s} value={s}>{MCD_STATUS_LABEL[s]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${prefix}-mcdAt`}>Идэвхжсэн / сүүлд тоо нэмсэн огноо</Label>
          <Input id={`${prefix}-mcdAt`} name="mcdActivatedAt" type="date" defaultValue={details.mcdActivatedAt?.slice(0, 10) ?? ""} />
        </div>
      </fieldset>
    </div>
  );
}

/** Where the subscription stands on the distributor portal, and whether seats can still be reduced. */
function McdSummary({ details }: { details: ProvisionDetails }) {
  if (!details.mcdSubscriptionId && !details.mcdStatus && !details.mcdActivatedAt) return null;
  const ends = reduceWindowEnds(details.mcdActivatedAt);
  const annual = (details.license?.termMonths ?? 12) >= 12;
  const open = ends ? ends.getTime() > Date.now() : false;
  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-sm">
      <div className="text-xs font-medium text-muted-foreground">MCD</div>
      <div className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <span>Subscription ID: {details.mcdSubscriptionId || "—"}</span>
        <span>Вендорын ID: {details.vendorSubscriptionId || "—"}</span>
        <span className={cn(details.mcdStatus === "ERROR" && "text-warning", details.mcdStatus === "ACTIVE" && "text-success")}>
          Статус: {details.mcdStatus ? MCD_STATUS_LABEL[details.mcdStatus] : "—"}
        </span>
        {annual && ends && (
          <span className={open ? "text-warning" : "text-muted-foreground"}>
            {open
              ? `Тоо бууруулах/цуцлах боломжтой: ${ends.toLocaleDateString("mn-MN")} хүртэл`
              : `Тоо бууруулах хугацаа дууссан (${ends.toLocaleDateString("mn-MN")}) — сунгалт хүртэл түгжигдсэн`}
          </span>
        )}
      </div>
      {details.mcdStatus === "CREATING" && (
        <p className="mt-2 text-xs text-warning">«Creating» байхад ижил бүтээгдэхүүнд дахин захиалга бүү үүсгэ.</p>
      )}
    </div>
  );
}

type Props = {
  order: {
    id: string;
    status: DomainOrderStatus;
    serviceType: ServiceType;
    adminNotes: string | null;
    provisionDetails: ProvisionDetails | null;
    paymentCompleted: boolean;
    paymentMethod?: string;
  };
  canManage: boolean;
};

function CheckItem({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="flex items-center gap-3 text-sm">
      {done ? (
        <Check className="size-4 shrink-0 text-accent" aria-hidden />
      ) : (
        <Circle className="size-4 shrink-0 text-muted-foreground/50" aria-hidden />
      )}
      <span className={cn(done ? "text-foreground" : "text-muted-foreground")}>{label}</span>
    </li>
  );
}

export function ServiceOrderFulfillment({ order, canManage }: Props) {
  const transitions = DOMAIN_ORDER_TRANSITIONS[order.status] ?? [];
  const paymentDone =
    order.paymentCompleted || ["PAID", "FULFILLING", "COMPLETED"].includes(order.status);
  const provisioned = order.status === "COMPLETED";
  const details = order.provisionDetails ?? {};

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">Тохируулгын checklist</h2>
        <ul className="space-y-3">
          <CheckItem done={paymentDone} label="Төлбөр баталгаажсан" />
          <CheckItem
            done={["FULFILLING", "COMPLETED"].includes(order.status)}
            label={
              order.serviceType === "HOSTING"
                ? "Хостинг тохируулж байна"
                : order.serviceType === "LICENSE"
                  ? "Дистрибьютороос лиценз захиалсан"
                  : "Имэйл тохируулж байна"
            }
          />
          <CheckItem done={provisioned} label="Үйлчилгээ идэвхжсэн" />
          <CheckItem done={provisioned} label="Хэрэглэгчид мэдэгдсэн" />
        </ul>
        {order.serviceType === "LICENSE" && details.license && (
          <dl className="mt-5 grid gap-2 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">Бүтээгдэхүүн</dt><dd>{details.license.productName}</dd></div>
            <div><dt className="text-muted-foreground">Хэрэглэгчийн тоо</dt><dd>{details.license.seats}</dd></div>
            <div><dt className="text-muted-foreground">Хугацаа</dt><dd>{details.license.termMonths === 12 ? "1 жил" : `${details.license.termMonths} сар`}</dd></div>
            <div><dt className="text-muted-foreground">Нэгж үнэ</dt><dd>{details.license.unitMnt?.toLocaleString("mn-MN")}₮</dd></div>
            {details.license.regNumber && (
              <div><dt className="text-muted-foreground">ТТД</dt><dd>{details.license.regNumber}</dd></div>
            )}
          </dl>
        )}
        {order.serviceType === "LICENSE" && <McdSummary details={details} />}
        {order.serviceType === "LICENSE" && (
          <p className="mt-4 text-xs text-muted-foreground">
            &quot;Үйлчилгээ идэвхжүүлсэн&quot; дарахад доорх идэвхжүүлэх мэдээлэл хэрэглэгчид автоматаар имэйлээр очно.
          </p>
        )}
      </div>

      {order.status === "PENDING_PAYMENT" && !order.paymentCompleted && (
        <form action={adminMarkServiceOrderPaid} className="rounded-2xl border border-white/10 bg-card p-5 space-y-3">
          <input type="hidden" name="id" value={order.id} />
          <h3 className="font-semibold">Төлбөр баталгаажуулах</h3>
          <p className="text-sm text-muted-foreground">
            Банкны шилжүүлэг эсвэл гараар төлбөр хүлээн авсан бол баталгаажуулна уу.
            {order.paymentMethod === "BANK_TRANSFER" ? " (Банкны шилжүүлэг)" : ""}
          </p>
          <div className="space-y-2">
            <Label htmlFor="transactionId">Гүйлгээний дугаар (заавал биш)</Label>
            <Input id="transactionId" name="transactionId" placeholder="Жишээ: TXN123456" />
          </div>
          <Button type="submit" variant="gradient">
            Төлбөр төлөгдсөн гэж тэмдэглэх
          </Button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {transitions.map((target) => {
          if (target === "REFUNDED" && !canManage) return null;
          const isComplete = target === "COMPLETED";

          if (isComplete) {
            return (
              <form
                key={target}
                action={updateServiceOrderStatus}
                className="w-full space-y-4 rounded-2xl border border-white/10 bg-card p-5"
              >
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="status" value={target} />
                <h3 className="font-semibold">{SERVICE_ORDER_ACTION_LABELS[target]}</h3>
                {order.serviceType === "LICENSE" ? (
                  <LicenseFields details={details} prefix="complete" />
                ) : order.serviceType === "HOSTING" ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cpanelUrl">cPanel URL</Label>
                      <Input
                        id="cpanelUrl"
                        name="cpanelUrl"
                        defaultValue={details.cpanelUrl ?? ""}
                        placeholder="https://cpanel.example.mn"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cpanelUser">cPanel хэрэглэгч</Label>
                      <Input
                        id="cpanelUser"
                        name="cpanelUser"
                        defaultValue={details.cpanelUser ?? ""}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="mailboxCount">Имэйл хайрцгийн тоо</Label>
                    <Input
                      id="mailboxCount"
                      name="mailboxCount"
                      type="number"
                      min={1}
                      defaultValue={details.mailboxCount ?? ""}
                    />
                  </div>
                )}
                <Button type="submit" variant="gradient">
                  {SERVICE_ORDER_ACTION_LABELS[target]}
                </Button>
              </form>
            );
          }

          return (
            <form key={target} action={updateServiceOrderStatus}>
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="status" value={target} />
              <Button
                type="submit"
                variant={target === "CANCELLED" || target === "REFUNDED" ? "outline" : "default"}
                className={
                  target === "CANCELLED" || target === "REFUNDED"
                    ? "border-red-500/30 text-red-300"
                    : ""
                }
              >
                {SERVICE_ORDER_ACTION_LABELS[target] ?? target}
              </Button>
            </form>
          );
        })}
      </div>

      <form
        action={saveServiceProvisionDetails}
        className="rounded-2xl border border-white/10 bg-card p-6 space-y-4"
      >
        <input type="hidden" name="id" value={order.id} />
        <h2 className="text-lg font-semibold">Админ тэмдэглэл</h2>
        {order.serviceType === "LICENSE" ? (
          <LicenseFields details={details} prefix="note" />
        ) : order.serviceType === "HOSTING" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="note-cpanel-url">cPanel URL</Label>
              <Input id="note-cpanel-url" name="cpanelUrl" defaultValue={details.cpanelUrl ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="note-cpanel-user">cPanel хэрэглэгч</Label>
              <Input id="note-cpanel-user" name="cpanelUser" defaultValue={details.cpanelUser ?? ""} />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="note-mailbox-count">Имэйл хайрцгийн тоо</Label>
            <Input
              id="note-mailbox-count"
              name="mailboxCount"
              type="number"
              min={1}
              defaultValue={details.mailboxCount ?? ""}
            />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="adminNotes">Тэмдэглэл</Label>
          <Textarea id="adminNotes" name="adminNotes" rows={4} defaultValue={order.adminNotes ?? ""} />
        </div>
        <Button type="submit" variant="outline">
          Хадгалах
        </Button>
      </form>
    </div>
  );
}
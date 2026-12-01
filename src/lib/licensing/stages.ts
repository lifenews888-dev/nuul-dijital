/** Licence sales stages, in order. Pure — safe for client and server. */
export const STAGES = [
  { value: "NEW", label: "Шинэ" },
  { value: "CLARIFY", label: "Харилцагчаас тодруулж байна" },
  { value: "RFQ_SENT", label: "Дистрибьютороос асуусан" },
  { value: "QUOTED", label: "Санал илгээсэн" },
  { value: "WON", label: "Төлсөн / хожсон" },
  { value: "LOST", label: "Алдсан" },
] as const;

export type Stage = (typeof STAGES)[number]["value"];

export function stageLabel(stage: string | null | undefined): string {
  return STAGES.find((s) => s.value === stage)?.label ?? "Шинэ";
}

/** Older rows have no stage; read one from the coarse status. */
export function effectiveStage(q: { stage: string | null; status: string }): Stage {
  if (q.stage && STAGES.some((s) => s.value === q.stage)) return q.stage as Stage;
  if (q.status === "WON") return "WON";
  if (q.status === "LOST") return "LOST";
  if (q.status === "NEW") return "NEW";
  return "QUOTED";
}

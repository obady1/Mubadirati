// =====================================================================
//  Mubadirati — Predefined notification templates (Phase 3)
//  Admins pick one of these to quickly populate the broadcast form.
//  The template only fills the title/body defaults — the admin can still
//  edit them before sending. Body length is capped at 500 chars by the
//  API Zod schema, so keep each template well under that.
// =====================================================================
export interface NotificationTemplate {
  id: string;
  /** Short label shown in the dropdown. */
  label: string;
  title: string;
  body: string;
  /** Optional default link (relative URL). */
  link?: string;
  /** Suggested default audience for this template. */
  defaultAudience?: "ALL" | "ORGANIZATIONS" | "VOLUNTEERS" | "GOVERNORATE";
}

export const NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
  {
    id: "platform_update",
    label: "تحديث في المنصة",
    title: "تحديث في منصة مبادرتي",
    body: "نُعلن عن تحديث جديد في منصة مبادرتي لتحسين تجربتكم. يرجى الاطلاع على التفاصيل عبر الرابط المرفق.",
    defaultAudience: "ALL",
  },
  {
    id: "security_alert",
    label: "تنبيه أمني",
    title: "تنبيه أمني",
    body: "يرجى الحذر من أي رسائل أو روابط مشبوهة تدّعي أنها من منصة مبادرتي. لا نطلب كلمات المرور أو بياناتك المصرفية أبداً.",
    defaultAudience: "ALL",
  },
  {
    id: "event_invitation",
    label: "دعوة لفعالية تطوعية",
    title: "دعوة لفعالية تطوعية",
    body: "ندعوكم للمشاركة في فعالية تطوعية قادمة. ستجدون التفاصيل والمواعيد عبر رابط الفعالية.",
    defaultAudience: "VOLUNTEERS",
  },
  {
    id: "general_announcement",
    label: "إعلان عام",
    title: "إعلان عام",
    body: "لدينا إعلان جديد نود مشاركته معكم. يرجى الاطلاع على التفاصيل.",
    defaultAudience: "ALL",
  },
];

/** Look up a template by id; returns undefined if not found. */
export function findTemplate(id: string): NotificationTemplate | undefined {
  return NOTIFICATION_TEMPLATES.find((t) => t.id === id);
}

/** The set of audience values allowed for a broadcast notification. */
export type NotificationAudience = "ALL" | "ORGANIZATIONS" | "VOLUNTEERS" | "GOVERNORATE";

export const AUDIENCE_OPTIONS: { value: NotificationAudience; label: string }[] = [
  { value: "ALL", label: "الكل" },
  { value: "ORGANIZATIONS", label: "المنظمات" },
  { value: "VOLUNTEERS", label: "المتطوّعون" },
  { value: "GOVERNORATE", label: "محافظة محددة" },
];

export const AUDIENCE_LABELS: Record<NotificationAudience, string> = {
  ALL: "الكل",
  ORGANIZATIONS: "المنظمات",
  VOLUNTEERS: "المتطوّعون",
  GOVERNORATE: "محافظة محددة",
};

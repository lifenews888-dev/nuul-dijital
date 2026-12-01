export type Job = {
  slug: string;
  title: string;
  department: string;
  location: string;
  type: string;
  level: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
};

/**
 * Open positions are managed in the admin (Ажлын байр). No placeholder
 * vacancies here: an empty list shows "no openings" rather than jobs that
 * do not exist.
 */
export const jobs: Job[] = [];

export function getJob(slug: string) {
  return jobs.find((j) => j.slug === slug);
}

export const perks = [
  "Уян хатан, алсаас ажиллах боломж",
  "Өөрсдийн ажиллуулдаг платформууд дээр бодит ажил",
  "AI хэрэгслээр хурдан хөгжүүлэх орчин",
  "Шууд үүсгэн байгуулагчтай хамт ажиллана",
];

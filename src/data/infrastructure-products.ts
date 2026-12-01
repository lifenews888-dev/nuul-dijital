import { AppWindow, Globe, type LucideIcon } from "lucide-react";

export type InfrastructureProduct = {
  id: "domains" | "hosting" | "email" | "ssl" | "software";
  href: string;
  icon: LucideIcon;
  accent?: "blue" | "cyan";
};

export const infrastructureProducts: InfrastructureProduct[] = [
  // Hosting, business email and SSL return here once they actually open.
  { id: "domains", href: "/domains", icon: Globe, accent: "blue" },
  { id: "software", href: "/software", icon: AppWindow, accent: "blue" },
];
import {
  Building2,
  CalendarCheck,
  Cpu,
  CreditCard,
  Gauge,
  Globe,
  Languages,
  Leaf,
  MessageCircle,
  Newspaper,
  PartyPopper,
  Rocket,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

/** Ícones disponíveis para as opções do orçamento (nome salvo no banco → componente). */
export const ICONS: Record<string, LucideIcon> = {
  "building-2": Building2,
  "calendar-check": CalendarCheck,
  cpu: Cpu,
  "credit-card": CreditCard,
  gauge: Gauge,
  globe: Globe,
  languages: Languages,
  leaf: Leaf,
  "message-circle": MessageCircle,
  newspaper: Newspaper,
  "party-popper": PartyPopper,
  rocket: Rocket,
  "shopping-bag": ShoppingBag,
  "sliders-horizontal": SlidersHorizontal,
  sparkles: Sparkles,
  users: Users,
  zap: Zap,
};

export function OptionIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden />;
}

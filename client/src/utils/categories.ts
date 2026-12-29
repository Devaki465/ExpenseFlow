import {
  Briefcase,
  Car,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#f97316',
  Housing: '#4f46e5',
  Utilities: '#0891b2',
  Transport: '#d97706',
  Healthcare: '#e11d48',
  Entertainment: '#9333ea',
  Shopping: '#db2777',
  Education: '#2563eb',
  Salary: '#059669',
  Freelance: '#0d9488',
  Investment: '#16a34a',
  Gift: '#f59e0b',
  Other: '#64748b',
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Food: Utensils,
  Housing: Home,
  Utilities: Zap,
  Transport: Car,
  Healthcare: HeartPulse,
  Entertainment: Film,
  Shopping: ShoppingBag,
  Education: GraduationCap,
  Salary: Briefcase,
  Freelance: Laptop,
  Investment: TrendingUp,
  Gift: Gift,
  Other: Tag,
};

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Other;
}

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? Tag;
}

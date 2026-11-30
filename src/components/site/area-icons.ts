import { Bot, ClipboardCheck, Lock, ShieldCheck, Truck, type LucideIcon } from 'lucide-react';
import type { AreaKey } from '../../copy.ts';

export const areaIcons: Record<AreaKey, LucideIcon> = {
  quality: ClipboardCheck,
  security: ShieldCheck,
  privacy: Lock,
  suppliers: Truck,
  ai: Bot,
};

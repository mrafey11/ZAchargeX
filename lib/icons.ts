import {
  BadgeCheck,
  BatteryCharging,
  Car,
  ClipboardCheck,
  FileText,
  FolderCheck,
  Gauge,
  Handshake,
  ScanSearch,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** Icons for STEPS in lib/content.ts (same order). */
export const STEP_ICONS: LucideIcon[] = [Car, ScanSearch, FileText, Wrench, BadgeCheck];

/** Icons for CHECKLIST in lib/content.ts (same order). */
export const CHECKLIST_ICONS: LucideIcon[] = [ClipboardCheck, ScanSearch, FileText, Gauge, Wrench, BatteryCharging, Handshake, FolderCheck];

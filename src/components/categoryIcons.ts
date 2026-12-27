import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  Home,
  Laptop,
  LifeBuoy,
  type LucideIcon,
} from 'lucide-react';
import type { FaqCategory } from '@/src/types';

export const CATEGORY_ICON_MAP: Record<FaqCategory, LucideIcon> = {
  Admissions: GraduationCap,
  Academics: BookOpen,
  'Examination Rules': ClipboardCheck,
  Scholarships: Award,
  Placements: Briefcase,
  Hostel: Home,
  Fees: CreditCard,
  'Campus Facilities': Building2,
  Internships: Laptop,
  'Student Services': LifeBuoy,
};

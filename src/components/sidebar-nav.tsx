'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Stethoscope, Pill, MapPin, Hospital, Activity, FileText, Beaker } from 'lucide-react';

const navItems = [
  { href: '/symptom-checker', label: 'Symptom Checker', icon: Stethoscope },
  { href: '/medication-interaction', label: 'Interaction Checker', icon: Pill },
  { href: '/find-care', label: 'Find Care', icon: MapPin },
  { href: '/lab-report-analyzer', label: 'Lab Report Analyzer', icon: Beaker },
  { href: '/admin-dashboard', label: 'Admin Dashboard', icon: Hospital },
  { href: '/patient-risk-prediction', label: 'Patient Risk', icon: Activity },
  { href: '/clinical-documentation', label: 'Clinical Notes', icon: FileText },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref legacyBehavior>
            <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.label}>
              <span>
                <item.icon />
                <span>{item.label}</span>
              </span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

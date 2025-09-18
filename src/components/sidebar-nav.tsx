
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Stethoscope, Pill, MapPin, Hospital, Activity, FileText, Beaker, ShieldPlus, Siren, Leaf, HeartCircuit } from 'lucide-react';

const navItems = [
  { href: '/symptom-checker', label: 'Symptom Checker', icon: Stethoscope },
  { href: '/medication-interaction', label: 'Interaction Checker', icon: Pill },
  { href: '/medication-adherence', label: 'Medication Adherence', icon: ShieldPlus },
  { href: '/find-care', label: 'Find Care', icon: MapPin },
  { href: '/lab-report-analyzer', label: 'Lab Report Analyzer', icon: Beaker },
  { href: '/health-sentinel', label: 'Health Sentinel', icon: Siren },
  { href: '/health-radar', label: 'Health Radar', icon: Leaf },
  { href: '/digital-twin', label: 'Digital Twin', icon: HeartCircuit },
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
          <SidebarMenuButton asChild isActive={pathname.startsWith(item.href)} tooltip={item.label}>
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}



import { Icons } from '@/components/icons';
import { SiteHeader } from '@/components/site-header';
import { SidebarNav } from '@/components/sidebar-nav';
import { AppointmentProvider } from '@/context/AppointmentContext';
import { AppointmentReminder } from '@/components/appointment-reminder';
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarFooter } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseProvider } from '@/context/FirebaseContext';
import { AuthProvider } from '@/context/AuthContext';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FirebaseProvider>
      <AuthProvider>
        <AppointmentProvider>
          <SidebarProvider>
            <Sidebar>
              <SidebarHeader>
                <div className="flex items-center gap-2.5 p-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Icons.logo className="h-5 w-5" />
                  </div>
                  <span className="text-xl font-semibold text-sidebar-foreground">HealthWise</span>
                </div>
              </SidebarHeader>
              <SidebarContent className="p-2">
                <SidebarNav />
              </SidebarContent>
              <SidebarFooter>
                <AppointmentReminder />
              </SidebarFooter>
            </Sidebar>
            <SidebarInset>
              <SiteHeader />
              <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background overflow-y-auto">
                  {children}
              </main>
            </SidebarInset>
          </SidebarProvider>
          <Toaster />
        </AppointmentProvider>
      </AuthProvider>
    </FirebaseProvider>
  );
}

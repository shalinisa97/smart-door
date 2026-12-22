import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from '../components/Sidebar';
import { DashboardHeader } from '../components/DashboardHeader';
import { useApp } from '../context/AppContext';
import { OverviewModule } from '../modules/OverviewModule';
import { DoorControlModule } from '../modules/DoorControlModule';
import { VisitorModule } from '../modules/VisitorModule';
import { GuestPassModule } from '../modules/GuestPassModule';
import { HistoryModule } from '../modules/HistoryModule';
import { AlertsModule } from '../modules/AlertsModule';
import { FamilyModule } from '../modules/FamilyModule';
import { ReportsModule } from '../modules/ReportsModule';
import { CalendarModule } from '../modules/CalendarModule';
import { AssistantModule } from '../modules/AssistantModule';
import { VacationModule } from '../modules/VacationModule';
import { EmergencyModule } from '../modules/EmergencyModule';
import { SettingsModule } from '../modules/SettingsModule';
import { ProfileModule } from '../modules/ProfileModule';

export const DashboardLayout: React.FC = () => {
  const { section } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderSection = () => {
    switch (section) {
      case 'overview':
        return <OverviewModule />;
      case 'doors':
        return <DoorControlModule />;
      case 'visitors':
        return <VisitorModule />;
      case 'passes':
        return <GuestPassModule />;
      case 'history':
        return <HistoryModule />;
      case 'alerts':
        return <AlertsModule />;
      case 'family':
        return <FamilyModule />;
      case 'reports':
        return <ReportsModule />;
      case 'calendar':
        return <CalendarModule />;
      case 'assistant':
        return <AssistantModule />;
      case 'vacation':
        return <VacationModule />;
      case 'emergency':
        return <EmergencyModule />;
      case 'settings':
        return <SettingsModule />;
      case 'profile':
        return <ProfileModule />;
      default:
        return <OverviewModule />;
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader onOpenMobileSidebar={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {renderSection()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Dashboard compact footer with exact creator signature */}
        <footer className="no-print flex flex-col items-center justify-between gap-2 border-t border-[var(--border-glass)] px-6 py-4 text-xs text-[var(--text-muted)] sm:flex-row">
          <span>SMART DOOR · Interactive Simulation Platform (No Hardware Connected)</span>
          <span className="accent-glow-text select-none font-display text-xs font-medium tracking-[0.14em] transition-all duration-300 sm:ml-auto">
            @S A Shalini
          </span>
        </footer>
      </div>
    </div>
  );
};

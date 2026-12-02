import { Menu, Plus } from 'lucide-react';
import { PageId } from '../types/expense';

interface TopBarProps {
  activePage: PageId;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
  analytics: 'Analytics',
  settings: 'Settings',
};

export function TopBar({
  activePage,
  onOpenMobileMenu,
  onOpenAddModal,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E4E7F0] bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E4E7F0] text-[#243B64] hover:bg-[#EEF0FF] lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#243B64]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-[#243B64] sm:text-xl">
          {PAGE_TITLES[activePage]}
        </h1>
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#243B64] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#1B2E4F] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#243B64]"
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Add Transaction</span>
      </button>
    </header>
  );
}

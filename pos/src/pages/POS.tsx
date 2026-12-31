import { useState, useRef } from 'react';
import { t } from '../i18n';
import { LayoutGrid, List, Star } from 'lucide-react';
import CategoryTabs from '../components/CategoryTabs';
import SearchInput from '../components/SearchInput';
import type { MenuViewMode } from '../components/MenuCard';
import OrderPanel from '../components/OrderPanel';
import ProductDialog from '../components/ProductDialog';
import MenuList from '../components/MenuList';
import { usePOSStore } from '../store/pos-store';
import { cn } from '@ury/ui';
import { Spinner } from '@ury/ui';
import InitialLoader from '../components/InitialLoader';

const VIEW_MODES: { mode: MenuViewMode; icon: React.ElementType; label: string }[] = [
  { mode: 'grid', icon: LayoutGrid, label: 'menu.grid_view' },
  { mode: 'list', icon: List, label: 'menu.list_view' },
];

export default function POS() {
  const {
    quickFilter,
    setQuickFilter,
    searchQuery,
    setSearchQuery,
    setSelectedItem,
    addToOrder,
    loading,
    error,
    isMenuInteractionDisabled,
    isInitializing,
  } = usePOSStore();
  
  const menuDisabled = isMenuInteractionDisabled();
  const [viewMode, setViewMode] = useState<MenuViewMode>('grid');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);
  const clickCountRef = useRef(0);

  const handleItemClick = (item: any) => {
    if (isMenuInteractionDisabled()) return;
    
    clickCountRef.current += 1;
    
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current === 1) {
        // Single click - add to cart
        addToOrder({ ...item, quantity: 1 });
      } else if (clickCountRef.current === 2) {
        // Double click - open dialog
        setSelectedItem(item);
        setIsDialogOpen(true);
      }
      clickCountRef.current = 0;
    }, 250); // 250ms threshold for double click
  };

  if (isInitializing) {
    return <InitialLoader />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-xl font-semibold text-red-600 mb-2">Failed to load POS</p>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner message={t('common.loading_menu_items')} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-red-600">{t('common.error_loading_menu_items')}</p>
          <p className="text-sm text-gray-500 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col">
        <CategoryTabs disabled={menuDisabled} />
        <div className="flex items-center gap-2 border-b border-gray-200 bg-white px-3 py-2">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t('header.search_placeholder_menu')}
          />
          <button
            type="button"
            onClick={() => setQuickFilter(quickFilter === 'special' ? 'all' : 'special')}
            disabled={menuDisabled}
            aria-pressed={quickFilter === 'special'}
            className={cn(
              'flex h-10 flex-shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50',
              quickFilter === 'special'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            )}
          >
            <Star className="h-4 w-4" />
            {t('menu.special_items')}
          </button>
          <div className="flex flex-shrink-0 rounded-lg bg-gray-100 p-0.5">
            {VIEW_MODES.map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                aria-pressed={viewMode === mode}
                aria-label={t(label)}
                title={t(label)}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                  viewMode === mode ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:bg-gray-200'
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>

        <MenuList onItemClick={handleItemClick} viewMode={viewMode} />
      </div>
      <OrderPanel />
      {isDialogOpen && <ProductDialog onClose={() => setIsDialogOpen(false)} />}
    </div>
  );
}

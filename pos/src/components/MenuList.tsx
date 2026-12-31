import { useEffect, useMemo } from 'react';
import { usePOSStore } from '../store/pos-store';
import MenuCard, { type MenuViewMode } from './MenuCard';
import { Spinner } from '@ury/ui';
import { cn } from '@ury/ui';
import { t } from '../i18n';

interface MenuListProps {
  onItemClick: (item: any) => void;
  viewMode: MenuViewMode;
}

const MenuList: React.FC<MenuListProps> = ({ onItemClick, viewMode }) => {
  const {
    menuItems,
    activeOrders,
    menuLoading,
    error,
    selectedCategory,
    searchQuery,
    quickFilter,
    fetchMenuItems,
    isMenuInteractionDisabled,
    isOrderInteractionDisabled
  } = usePOSStore();

  useEffect(() => {
    fetchMenuItems();
  }, [fetchMenuItems]);

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const searchTerm = searchQuery.toLowerCase();
      const matchesCategory = !selectedCategory || item.course === selectedCategory;
      const matchesSearch = !searchQuery || 
        item.name.toLowerCase().includes(searchTerm) ||
        item.item.toLowerCase().includes(searchTerm);
      const matchesFilter = quickFilter === 'all' || 
        (quickFilter === 'special' && item.special_dish === 1);
      
      return matchesCategory && matchesSearch && matchesFilter;
    });
  }, [menuItems, selectedCategory, searchQuery, quickFilter]);

  const cartQuantities = useMemo(() => {
    const quantities: Record<string, number> = {};
    for (const item of activeOrders) {
      quantities[item.id] = Math.round(((quantities[item.id] ?? 0) + item.quantity) * 1000) / 1000;
    }
    return quantities;
  }, [activeOrders]);

  const isInteractionDisabled = isMenuInteractionDisabled() || isOrderInteractionDisabled();

  return (
    <div className="min-h-0 flex-1 overflow-auto bg-gray-50">
      <div className="p-4">
        {menuLoading ? (
          <div className="h-96">
            <Spinner message={t('common.loading_menu_items')} />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-red-600 text-center">
              <p className="text-lg font-medium">{t('common.error_loading_menu_items')}</p>
              <p className="text-sm mt-2">{error}</p>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-gray-500 text-center">
              <p className="text-lg font-medium">{t('common.no_items_found')}</p>
              <p className="text-sm mt-2">{t('common.try_adjusting_filters')}</p>
            </div>
          </div>
        ) : (
          <div className={cn(
            "grid gap-3",
            viewMode === 'list'
              ? "grid-cols-1 xl:grid-cols-2"
              : "grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]",
            isInteractionDisabled && "opacity-50 pointer-events-none"
          )}>
            {filteredItems.map((item) => (
              <MenuCard
                key={item.id}
                id={item.id}
                name={item.name}
                price={item.price}
                item_image={item.image}
                course={item.course_label || item.course}
                item={item.item}
                cartQuantity={cartQuantities[item.id]}
                viewMode={viewMode}
                onClick={() => onItemClick(item)}
                disabled={isInteractionDisabled}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuList; 
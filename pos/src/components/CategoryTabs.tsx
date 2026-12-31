import { Menu } from 'lucide-react';
import { cn } from '@ury/ui';
import { usePOSStore } from '../store/pos-store';
import { t } from '../i18n';

interface CategoryTabsProps {
  disabled?: boolean;
}

const CategoryTabs = ({ disabled }: CategoryTabsProps) => {
  const { selectedCategory, setSelectedCategory, menuItems, categories } = usePOSStore();

  const tabs = [
    { name: '', label: t('pos_sidebar.all_items'), count: menuItems.length },
    ...categories.map((category) => ({
      ...category,
      count: menuItems.filter((item) => item.course === category.name).length,
    })),
  ];

  return (
    <div
      role="group"
      aria-label={t('pos_sidebar.categories')}
      className={cn(
        'flex items-center gap-2 overflow-x-auto border-b border-gray-200 bg-white p-3',
        disabled && 'pointer-events-none opacity-50'
      )}
    >
      {tabs.map((tab) => {
        const isSelected = selectedCategory === tab.name;
        return (
          <button
            key={tab.name}
            type="button"
            onClick={() => setSelectedCategory(tab.name)}
            disabled={disabled}
            aria-pressed={isSelected}
            className={cn(
              'flex h-10 flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-xs font-medium ring-inset transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
              isSelected
                ? 'bg-blue-50 text-blue-700 shadow-sm ring-2 ring-blue-500'
                : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50'
            )}
          >
            {tab.name === '' && <Menu className="h-4 w-4" />}
            {tab.label}
            <span className={cn('tabular-nums', isSelected ? 'text-blue-600' : 'text-gray-500')}>{tab.count}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryTabs;

import { NavLink } from 'react-router-dom';
import { ClipboardList, LayoutGrid, Table } from 'lucide-react';
import { cn } from '@ury/ui';
import { t } from '../i18n';

const NavRail = () => {
  const navItems = [
    { icon: LayoutGrid, label: t('footer.pos'), path: '/' },
    { icon: Table, label: t('footer.table'), path: '/table' },
    { icon: ClipboardList, label: t('footer.orders'), path: '/orders' },
  ];

  return (
    <nav className="flex w-16 flex-shrink-0 flex-col items-center gap-2 border-e border-gray-200 bg-white py-3">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              'flex h-14 w-14 flex-col items-center justify-center gap-1 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
              isActive
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            )
          }
        >
          <item.icon className="h-5 w-5" />
          <span className="text-[11px] font-medium leading-none">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default NavRail;

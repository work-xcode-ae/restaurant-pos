import { FC, useState } from 'react';
import { cn } from '@ury/ui';
import { formatCurrency } from '@ury/core';

export type MenuViewMode = 'grid' | 'list';

interface MenuCardProps {
  id: string;
  name: string;
  price: number;
  item_image: string | null;
  course?: string;
  item: string;
  cartQuantity?: number;
  viewMode?: MenuViewMode;
  onClick?: () => void;
  disabled?: boolean;
}

export const ItemImage: FC<{ src: string | null; name: string; className?: string }> = ({ src, name, className }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className={cn('flex items-center justify-center overflow-hidden bg-gray-100 font-medium text-gray-500', className)}>
      {src && src !== failedSrc ? (
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <span aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  );
};

const MenuCard: FC<MenuCardProps> = ({
  name,
  price,
  item_image,
  course,
  cartQuantity = 0,
  viewMode = 'grid',
  onClick,
  disabled
}) => {
  const isList = viewMode === 'list';

  return (
    <button
      type="button"
      title={name}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'relative rounded-lg border border-gray-200 bg-white text-start transition-[border-color,box-shadow] duration-100 hover:border-blue-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        isList ? 'flex items-center gap-3 p-2' : 'p-2.5',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      {cartQuantity > 0 && (
        <span className="absolute -end-2 -top-2 z-10 min-w-[1.75rem] rounded-md border-2 border-white bg-green-600 px-2 py-0.5 text-center text-xs font-bold tabular-nums text-white shadow-md">
          {cartQuantity}
        </span>
      )}
      <ItemImage
        src={item_image}
        name={name}
        className={cn('rounded-md', isList ? 'h-12 w-12 flex-shrink-0 text-sm' : 'mb-2 aspect-square text-2xl')}
      />
      <div className={cn('min-w-0', isList && 'flex flex-1 items-center justify-between gap-3')}>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold leading-tight text-gray-900">{name}</h3>
          <p className="mt-0.5 truncate text-xs text-gray-500">{course || '\u00a0'}</p>
        </div>
        <p className={cn('flex-shrink-0 text-sm font-semibold tabular-nums text-blue-600', !isList && 'mt-1')}>
          {formatCurrency(price)}
        </p>
      </div>
    </button>
  );
};

export default MenuCard;

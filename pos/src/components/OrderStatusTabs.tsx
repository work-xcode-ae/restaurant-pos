import { Button } from '@ury/ui';
import { getOrderStatusTypes, OrderStatusType } from '../data/order-types';
import { usePOSStore } from '../store/pos-store';
import { t } from '../i18n';

interface OrderStatusTabsProps {
  disabled?: boolean;
  selectedStatus: OrderStatusType;
  setSelectedStatus: (status: OrderStatusType) => void;
}

const OrderStatusTabs = ({ 
  disabled,
  selectedStatus,
  setSelectedStatus,
}: OrderStatusTabsProps) => {
  const { posProfile } = usePOSStore();
  
  // Get the appropriate status types based on POS profile settings
  const statusTypes = getOrderStatusTypes(posProfile?.view_all_status, posProfile?.paid_limit);

  return (
    <div
      role="group"
      aria-label={t('orders.status_title')}
      className="flex flex-shrink-0 items-center gap-2 overflow-x-auto border-b border-gray-200 bg-white p-3"
    >
      {statusTypes.map((status) => (
        <Button
          key={status.value}
          variant="tab"
          data-selected={selectedStatus === status.value}
          aria-pressed={selectedStatus === status.value}
          onClick={() => setSelectedStatus(status.value as OrderStatusType)}
          disabled={disabled}
          className="flex-shrink-0"
        >
          {t(`order_status_types.${status.value.toLowerCase().replace(/ /g, '_')}`)}
        </Button>
      ))}
    </div>
  );
};

export default OrderStatusTabs;

import { useState } from 'react';
import { Trash2, Edit, Plus, Minus, Loader2, MessageSquare, Send, ShoppingBag, X } from 'lucide-react';
import { usePOSStore } from '../store/pos-store';
import { cn } from '@ury/ui';
import { formatCurrency } from '@ury/core';
import { CustomerSelect } from './CustomerSelect';
import { ItemImage } from './MenuCard';
import ProductDialog from './ProductDialog';
import OrderTypeSelect from './OrderTypeSelect';
import CommentDialog from './CommentDialog';
import { Button } from '@ury/ui';
import { Spinner } from '@ury/ui';
import { syncOrder } from '../lib/order-api';
import { useRootStore } from '../store/root-store';
import type { RootState } from '../store/root-store';
import { showToast } from '@ury/ui';
import { DINE_IN } from '../data/order-types';
import { t } from '../i18n';

const OrderPanel = () => {
  const { 
    activeOrders, 
    removeFromOrder, 
    updateQuantity, 
    clearOrder, 
    setSelectedItem,
    orderLoading,
    isOrderInteractionDisabled,
    isUpdatingOrder,
    posProfile,
    selectedOrderType,
    selectedTable,
    selectedRoom,
    selectedCustomer,
    selectedAggregator,
    resetOrderState,
    paymentModes,
    orderId,
    orderComment,
    setOrderComment
  } = usePOSStore();
  const user = useRootStore((state: RootState) => state.user);
  const [editingItem, setEditingItem] = useState<typeof activeOrders[0] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCommentDialog, setShowCommentDialog] = useState(false);

  const calculateItemTotal = (item: typeof activeOrders[0]) => {
    const basePrice = item.selectedVariant?.price || item.price;
    const addonsTotal = item.selectedAddons?.reduce((sum, addon) => sum + addon.price, 0) || 0;
    return (basePrice + addonsTotal) * item.quantity;
  };

  const total = activeOrders.reduce(
    (sum, item) => sum + calculateItemTotal(item),
    0
  );

  const totalQuantity =
    Math.round(activeOrders.reduce((sum, item) => sum + item.quantity, 0) * 1000) / 1000;

  const handleEdit = (item: typeof activeOrders[0]) => {
    const menuItem = {
      ...item,
      variants: item.variants,
      addons: item.addons,
    };
    setSelectedItem(menuItem);
    setEditingItem(item);
  };

  const handleCommentSave = (comment: string) => {
    setOrderComment(comment);
  };

  const handleSubmit = async () => {
    try {
      if (!posProfile) {
        throw new Error(t('errors.pos_profile_not_found'));
      }

      if (!user?.name) {
        throw new Error(t('errors.user_not_logged_in'));
      }

      // Validate customer/aggregator details
      if (selectedOrderType === 'Aggregators') {
        if (!selectedAggregator?.customer) {
          showToast.error(t('errors.select_aggregator'));
          return;
        }
      } else if (!selectedCustomer?.name) {
        showToast.error(t('errors.select_customer'));
        return;
      }

      // Validate table selection for dine-in orders
      if (selectedOrderType === DINE_IN && !selectedTable) {
        showToast.error(t('errors.select_table', { order_type: DINE_IN }));
        return;
      }

      setIsSubmitting(true);
      
      const orderData = {
        items: activeOrders.map(item => ({
          item: item.id,
          item_name: item.name,
          rate: item.selectedVariant?.price || item.price,
          qty: item.quantity,
          comment: item.comment || undefined
        })),
        no_of_pax: 1,
        pos_profile: posProfile.name,
        order_type: selectedOrderType,
        table: selectedTable || undefined,
        room: selectedRoom || undefined,
        customer: selectedOrderType === 'Aggregators' ? selectedAggregator?.customer : selectedCustomer?.name,
        aggregator_id: selectedOrderType === 'Aggregators' ? selectedAggregator?.customer : undefined,
        cashier: posProfile.cashier,
        owner: posProfile.owner,
        mode_of_payment: paymentModes[0],
        last_invoice: isUpdatingOrder ? orderId : null,
        invoice: isUpdatingOrder ? orderId : null,
        waiter: user.name,
        comments: orderComment || undefined
      };

      await syncOrder(orderData);
      
      // Reset all states after successful order submission
      resetOrderState();
      showToast.success(isUpdatingOrder ? t('success.order_updated') : t('success.order_created'));
    } catch (error) {
      console.error('Failed to sync order:', error);
      // Frappe API error handling
      if (error && typeof error === 'object' && '_server_messages' in error && typeof (error as any)._server_messages === 'string') {
        try {
          const messages = JSON.parse((error as any)._server_messages);
          const messageObj = JSON.parse(messages[0]);
          showToast.error(messageObj.message || 'API error');
        } catch {
          showToast.error('API error');
        }
      } else if (error instanceof Error) {
        showToast.error(error.message);
      } else {
        showToast.error(t('errors.failed_process_order'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const EmptyCartUI = () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 p-8 text-center">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <ShoppingBag className="w-9 h-9 text-gray-500" />
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {t('cart.empty_title')}
      </h3>

      <p className="text-gray-500 text-sm mb-6 max-w-xs leading-relaxed">
        {t('cart.empty_subtitle')}
      </p>

      <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">
        <Plus className="w-4 h-4" />
        <span className="text-sm font-medium">{t('cart.click_to_add')}</span>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        {t('cart.double_click_hint')}
      </div>
    </div>
  );

  const LoadingOrderUI = () => (
    <div className="h-96">
      <Spinner message={t('cart.loading_order')} />
    </div>
  );

  const isInteractionDisabled = isOrderInteractionDisabled() || isSubmitting;

  return (
    <div className="flex h-full w-[24rem] flex-shrink-0 flex-col border-s border-gray-200 bg-white xl:w-[28rem]">
      <div className="flex-shrink-0 space-y-2 border-b border-gray-200 bg-gray-50 p-3">
        <OrderTypeSelect disabled={isInteractionDisabled} />
        <CustomerSelect disabled={isInteractionDisabled} />
      </div>

      {orderLoading ? (
        <LoadingOrderUI />
      ) : activeOrders.length === 0 ? (
        <EmptyCartUI />
      ) : (
        <>
          <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 py-1 pe-1 ps-3">
            <h2 className="text-sm font-bold text-gray-900">{t('cart.title')}</h2>
            <Button
              onClick={clearOrder}
              variant="ghost"
              size="sm"
              className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
              title={t('cart.clear_cart')}
              disabled={isInteractionDisabled}
            >
              <Trash2 className="h-4 w-4" />
              {t('cart.clear')}
            </Button>
          </div>

          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-gray-50 p-2">
            {activeOrders.map((item) => (
              <div
                key={item.uniqueId}
                className={cn(
                  'flex gap-2.5 rounded-lg border border-gray-200 bg-white p-2 transition-[border-color,box-shadow] hover:border-blue-300 hover:shadow-sm',
                  isInteractionDisabled && 'opacity-50'
                )}
              >
                <ItemImage
                  src={item.image}
                  name={item.name}
                  className="h-12 w-12 flex-shrink-0 rounded-lg border border-gray-200 text-sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-tight text-gray-900">{item.name}</h3>
                      {item.selectedVariant && (
                        <p className="text-xs text-gray-600">{item.selectedVariant.name}</p>
                      )}
                      {item.selectedAddons && item.selectedAddons.length > 0 && (
                        <p className="text-xs text-gray-500">
                          {item.selectedAddons.map((addon) => addon.name).join(', ')}
                        </p>
                      )}
                      {item.comment && <p className="text-xs italic text-orange-700">{item.comment}</p>}
                    </div>
                    <div className="-me-1 -mt-1 flex flex-shrink-0">
                      <Button
                        onClick={() => handleEdit(item)}
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                        title={t('cart.edit_item')}
                        aria-label={t('cart.edit_item')}
                        disabled={isInteractionDisabled}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => removeFromOrder(item.uniqueId!)}
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        title={t('cart.remove_item')}
                        aria-label={t('cart.remove_item')}
                        disabled={isInteractionDisabled}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="flex h-9 items-center overflow-hidden rounded-lg border border-gray-300">
                      <button
                        type="button"
                        aria-label="-"
                        onClick={() => {
                          const newQuantity = Math.max(0, Math.round((item.quantity - 1) * 1000) / 1000);
                          if (newQuantity <= 0) {
                            removeFromOrder(item.uniqueId!);
                          } else {
                            updateQuantity(item.uniqueId!, newQuantity);
                          }
                        }}
                        className="flex h-full w-9 items-center justify-center text-gray-700 hover:bg-gray-100 active:bg-gray-200"
                        disabled={isInteractionDisabled}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="flex h-full min-w-[2.75rem] items-center justify-center border-x border-gray-300 px-2 text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="+"
                        onClick={() => updateQuantity(item.uniqueId!, Math.round((item.quantity + 1) * 1000) / 1000)}
                        className="flex h-full w-9 items-center justify-center text-gray-700 hover:bg-gray-100 active:bg-gray-200"
                        disabled={isInteractionDisabled}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="text-base font-bold tabular-nums text-blue-600">
                      {formatCurrency(calculateItemTotal(item))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex-shrink-0 border-t border-gray-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-gray-600">
              <span className="font-medium">{t('cart.total_quantity')}</span>
              <span className="font-bold tabular-nums text-gray-900">{totalQuantity}</span>
            </div>
            <div className="mb-3 flex items-center justify-between rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 p-3">
              <span className="text-sm font-extrabold text-gray-900">{t('cart.total')}</span>
              <span className="text-xl font-extrabold tabular-nums text-blue-600">{formatCurrency(total)}</span>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => setShowCommentDialog(true)}
                variant="ghost"
                className="h-12 gap-1.5 rounded-lg bg-orange-50 px-4 font-semibold text-orange-700 hover:bg-orange-100 hover:text-orange-800"
                disabled={isInteractionDisabled}
              >
                <MessageSquare className={cn('h-4 w-4', orderComment && 'fill-current')} />
                {orderComment ? t('cart.edit_comment') : t('cart.add_comment')}
              </Button>
              <Button
                onClick={handleSubmit}
                variant="default"
                className="h-12 flex-1 gap-2 rounded-lg font-bold shadow-md hover:bg-blue-700"
                disabled={isInteractionDisabled}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isUpdatingOrder ? t('cart.updating_order') : t('cart.processing_order')}
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {isUpdatingOrder ? t('cart.update_order') : t('cart.add_new_order')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </>
      )}

      {editingItem && (
        <ProductDialog
          onClose={() => {
            setEditingItem(null);
            setSelectedItem(null);
          }}
          editMode
          initialVariant={editingItem.selectedVariant}
          initialAddons={editingItem.selectedAddons}
          initialQuantity={editingItem.quantity}
          itemToReplace={editingItem}
        />
      )}

      <CommentDialog
        isOpen={showCommentDialog}
        onClose={() => setShowCommentDialog(false)}
        onSave={handleCommentSave}
        initialComment={orderComment}
      />
    </div>
  );
};

export default OrderPanel; 
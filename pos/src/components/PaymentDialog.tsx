import React, { useState, useEffect } from 'react';
import { X, Percent, Banknote, CheckCircle2, CreditCard } from 'lucide-react';
import { usePOSStore } from '../store/pos-store';
import { formatCurrency } from '@ury/core';
import { Button, Input, Dialog, DialogContent, cn } from '@ury/ui';
import { call } from '@ury/core';
import { DEFAULT_PAYMENT_MODE } from '../data/order-types';
import { t } from '../i18n';


interface PaymentDialogProps {
  onClose: () => void;
  grandTotal: number;
  roundedTotal: number;
  invoice: string;
  customer: string;
  posProfile: string;
  table: string | null;
  tableLabel?: string | null;
  cashier: string;
  owner: string;
  fetchOrders: () => Promise<void>;
  clearSelectedOrder: () => void;
  discountPercentage?: number;
  discountAmount?: number;
}

const PaymentDialog: React.FC<PaymentDialogProps> = ({
  onClose,
  grandTotal,
  roundedTotal,
  invoice,
  customer,
  posProfile,
  table,
  tableLabel,
  cashier,
  owner,
  fetchOrders,
  clearSelectedOrder,
  discountPercentage,
  discountAmount
}) => {
  const { paymentModes, fetchPaymentModes, posProfile: storePosProfile } = usePOSStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discountType] = useState<'percentage'>('percentage'); // Only percentage now
  
  // Calculate effective percentage if only amount is provided (for invoice-level discounts)
  const effectivePercentage = discountPercentage 
    ? discountPercentage 
    : (discountAmount && grandTotal + discountAmount > 0 
        ? (discountAmount / (grandTotal + discountAmount)) * 100 
        : 0);
        
  const [discountValue, setDiscountValue] = useState<string>(effectivePercentage > 0 ? String(effectivePercentage) : '');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(discountAmount || 0); // Only tracking transaction discount!
  const [paymentInputs, setPaymentInputs] = useState<{ [mode: string]: string }>({});

  useEffect(() => {
    fetchPaymentModes();
  }, [fetchPaymentModes]);

  // Calculate split payment total
  const payments = paymentModes
    .map((mode: any) => {
      const id = typeof mode === 'string' ? mode : mode.id;
      const amount = parseFloat(paymentInputs[id] || '');
      return amount > 0 ? { mode_of_payment: id, amount } : null;
    })
    .filter(Boolean);
  const paymentsTotal = payments.reduce((sum, p: any) => sum + p.amount, 0);

  // baseTotal represents the amount before any invoice-level discount (like pricing rule or manual discount)
  const baseTotal = grandTotal + (discountAmount || 0);

  const handleApplyDiscount = () => {
    const value = parseFloat(discountValue);
    if (isNaN(value) || value <= 0) {
      setError(t('errors.invalid_discount'));
      return;
    }
    if (value > 100) {
      setError(t('errors.discount_exceeds_max'));
      return;
    }
    const calculatedDiscount = (baseTotal * value) / 100;
    setAppliedDiscount(calculatedDiscount);
    setError(null);
  };

  // Order summary logic
  const subtotal = baseTotal;
  const adjustment = roundedTotal - grandTotal;
  const roundedAdjustment = Math.round(adjustment * 100) / 100;
  const showAdjustment = Math.abs(roundedAdjustment) > 0.001;
  const totalDiscount = appliedDiscount;
  const discountedTotal = Math.max(0, subtotal - totalDiscount);
  // If discount is applied, round up; else, round normally
  const finalTotal = appliedDiscount > 0 ? Math.ceil(discountedTotal) : Math.round(discountedTotal);
  const finalAdjustment = finalTotal - discountedTotal;
  const roundedFinalAdjustment = Math.round(finalAdjustment * 100) / 100;
  const showFinalAdjustment = Math.abs(roundedFinalAdjustment) > 0.001;

  useEffect(()=>{
    const defaultPaymentModePresent=paymentModes.find((mode)=>mode===DEFAULT_PAYMENT_MODE)
    //only one payment mode should be present, then autofill the final amount, if not do not fill
    const otherPaymentModesNotEntered=Object.keys(paymentInputs).length<=1;
    if(finalTotal && paymentModes && DEFAULT_PAYMENT_MODE && defaultPaymentModePresent && otherPaymentModesNotEntered){
      //check if default payment mode is present in paymentModes
      setPaymentInputs((prev)=>({ 
        ...prev,
        [DEFAULT_PAYMENT_MODE]:String(finalTotal) 
      }))
    }
  },[finalTotal,paymentModes])

  // Helper to calculate remaining balance
  const getRemainingBalance = (currentId: string) => {
    const totalEntered = Object.entries(paymentInputs)
      .filter(([id]) => id !== currentId)
      .reduce((sum, [_, val]) => sum + (parseFloat(val) || 0), 0);
    return Math.max(0, finalTotal - totalEntered);
  };

  // Handler for input focus to auto-fill remaining balance
  const handlePaymentInputFocus = (id: string) => {
    setPaymentInputs(inputs => {
      // Only auto-fill if the field is empty or zero
      if (!inputs[id] || parseFloat(inputs[id]) === 0) {
        const remaining = getRemainingBalance(id);
        return { ...inputs, [id]: remaining > 0 ? String(remaining) : '' };
      }
      return inputs;
    });
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      await call.post('ury.ury.doctype.ury_order.ury_order.make_invoice', {
        additionalDiscount: discountValue ? parseFloat(discountValue) : null,
        cashier,
        customer,
        invoice,
        owner,
        payments,
        pos_profile: posProfile,
        table,
      });
      // Show toast and reload orders (assume showToast and reload available globally)
      if (typeof window !== 'undefined' && (window as any).showToast) {
        (window as any).showToast.success('Payment successful');
      }
      onClose();
      clearSelectedOrder();
      await fetchOrders();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const remaining = Math.max(0, finalTotal - paymentsTotal);
  const change = Math.max(0, paymentsTotal - finalTotal);
  const paidPercent = finalTotal > 0 ? Math.min(100, (paymentsTotal / finalTotal) * 100) : 0;
  // Display only: avoids floating point tails such as 0.30000000000000004
  const displayAmount = (amount: number) => formatCurrency(Math.round(amount * 100) / 100);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent variant="large" className="flex max-h-[90vh] flex-col p-0" showCloseButton={false}>
        <div className="flex flex-shrink-0 items-center justify-between px-6 pb-3 pt-5">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-gray-900">{t('payment.title')}</h2>
            <p className="truncate text-sm text-gray-500">
              {[invoice, tableLabel].filter(Boolean).join(' • ')}
            </p>
          </div>
          <Button onClick={onClose} variant="ghost" size="icon" aria-label={t('common.cancel')}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pb-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Total and progress */}
          <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-gray-600">{t('payment.total')}</p>
                <p className="text-2xl font-extrabold tabular-nums text-gray-900">{formatCurrency(finalTotal)}</p>
              </div>
              <div className="text-end">
                <p className={cn('text-xs font-medium', remaining > 0 ? 'text-orange-700' : 'text-green-700')}>
                  {change > 0 ? t('payment.change') : t('payment.remaining')}
                </p>
                <p className={cn('text-xl font-bold tabular-nums', remaining > 0 ? 'text-orange-700' : 'text-green-700')}>
                  {displayAmount(change > 0 ? change : remaining)}
                </p>
              </div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
              <div
                className={cn('h-full rounded-full transition-[width]', remaining > 0 ? 'bg-blue-500' : 'bg-green-500')}
                style={{ width: `${paidPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs font-medium tabular-nums text-gray-600">
              {t('payment.total_entered')}: {displayAmount(paymentsTotal)} / {formatCurrency(finalTotal)}
            </p>
          </div>

          {/* Payment methods - split payment */}
          <div>
            <h3 className="mb-2 text-sm font-bold text-gray-900">{t('payment.payment_methods')}</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {paymentModes.map((mode: any) => {
                const id = typeof mode === 'string' ? mode : mode.id;
                const name = typeof mode === 'string' ? mode : mode.name;
                const hasAmount = parseFloat(paymentInputs[id]) > 0;
                return (
                  <label
                    key={id}
                    className={cn(
                      'block cursor-text rounded-xl border bg-white p-3 transition-colors focus-within:border-blue-500',
                      hasAmount ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400'
                    )}
                  >
                    <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                      {/cash/i.test(name) ? (
                        <Banknote className="h-4 w-4 text-green-600" />
                      ) : (
                        <CreditCard className="h-4 w-4 text-blue-600" />
                      )}
                      {name}
                    </span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={paymentInputs[id] || ''}
                      onChange={e => setPaymentInputs(inputs => ({ ...inputs, [id]: e.target.value }))}
                      onFocus={() => handlePaymentInputFocus(id)}
                      placeholder={t('payment.amount_placeholder')}
                      className="font-semibold tabular-nums"
                      disabled={isProcessing}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Discount (conditional) */}
          {storePosProfile?.enable_discount === 1 && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-900">
                <Percent className="h-4 w-4" />
                {t('payment.apply_discount')}
              </h3>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder={t('payment.discount_placeholder')}
                  className="flex-1"
                />
                <Button onClick={handleApplyDiscount} variant="default">
                  {t('common.apply')}
                </Button>
              </div>
            </div>
          )}

          {/* Order summary */}
          <div className="space-y-1.5 text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('payment.subtotal')}</span>
              <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
            </div>
            {appliedDiscount > 0 && (
              <div className="flex justify-between font-semibold text-green-700">
                <span>{t('payment.discount')}</span>
                <span>-{formatCurrency(appliedDiscount)}</span>
              </div>
            )}
            {showFinalAdjustment && (
              <div className="flex justify-between text-blue-700">
                <span>{t('payment.adjustment')}</span>
                <span>{roundedFinalAdjustment > 0 ? '+' : ''}{formatCurrency(roundedFinalAdjustment)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 gap-2 border-t border-gray-200 p-4">
          <Button onClick={onClose} variant="secondary" className="h-12 px-6">
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handlePayment}
            disabled={isProcessing || payments.length === 0}
            className="h-12 flex-1 gap-2 font-bold shadow-md"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isProcessing ? t('payment.processing') : t('payment.pay_button', { amount: displayAmount(paymentsTotal > 0 ? paymentsTotal : finalTotal) })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentDialog;

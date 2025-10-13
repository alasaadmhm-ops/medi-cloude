'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import ProcedureSelect from '@/components/form/procedureSelect';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Plus, Trash2, Calendar, Receipt } from 'lucide-react';
import { CreateInvoiceData, InvoiceDetail, InstallmentPlan } from '@/types/billing';
import { Visit } from '@/types/visits';
import { invoicesRepository } from '@/lib/repositories';
import { money } from '@/lib/utils';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { MoneyInput } from '../ui/money-input';
import PaymentMethodSelector from './PaymentMethodSelector';

interface CreateInvoiceDialogProps {
  visit: Visit | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (invoice: any) => void;
}

interface Procedure {
  id: number;
  name: string;
  est_cost: string;
}

export default function CreateInvoiceDialog({
  visit,
  open,
  onClose,
  onSuccess
}: CreateInvoiceDialogProps) {
  const t = useTranslations('billing');
  const tCommon = useTranslations('common');
  const [paymentType, setPaymentType] = useState<'direct' | 'installment'>('direct');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online' | 'tabby' | 'card'>('cash');
  const [details, setDetails] = useState<InvoiceDetail[]>([
    {
      procedure_id: undefined,
      description: '',
      unit_price: 0,
      quantity: 1,
    }
  ]);

  // Populate invoice details from visit procedures when dialog opens
  useEffect(() => {
    if (open && visit && visit.procedures && visit.procedures.length > 0) {
      const procedureDetails: InvoiceDetail[] = visit.procedures.map(procedure => ({
        procedure_id: procedure.id,
        description: procedure.name,
        unit_price: parseFloat(procedure.est_cost) || 0,
        quantity: 1,
      }));
      setDetails(procedureDetails);
    } else if (open && visit) {
      // If no procedures, reset to empty form
      setDetails([{
        procedure_id: undefined,
        description: '',
        unit_price: 0,
        quantity: 1,
      }]);
    }
  }, [open, visit]);
  const [installmentPlan, setInstallmentPlan] = useState<InstallmentPlan & { payment_method?: string }>({
    num_installments: 2,
    start_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow
    frequency: 'monthly',
    payment_method: undefined,
  });
  const [downPayment, setDownPayment] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = useMemo(() => {
    return details.reduce((total, detail) => {
      const subtotal = detail.unit_price * detail.quantity;
      let discountAmount = 0;
      if (detail.discount_percentage) {
        discountAmount = subtotal * (detail.discount_percentage / 100);
      } else if (detail.discount_amount) {
        discountAmount = detail.discount_amount;
      }
      const insuranceCover = detail.insurance_cover_amount || 0;
      return total + subtotal - discountAmount - insuranceCover;
    }, 0);
  }, [details]);

  const addDetail = useCallback(() => {
    setDetails(prev => [...prev, {
      procedure_id: undefined,
      description: '',
      unit_price: 0,
      quantity: 1,
    }]);
  }, []);

  const removeDetail = useCallback((index: number) => {
    setDetails(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateDetail = useCallback((index: number, field: keyof InvoiceDetail, value: any) => {
    setDetails(prev => prev.map((detail, i) => {
      if (i !== index) return detail;

      const updatedDetail = { ...detail, [field]: value };

      // If procedure is selected, populate unit_price and description
      if (field === 'procedure_id' && value && typeof value === 'object') {
        const procedure = value as Procedure;
        updatedDetail.procedure_id = procedure.id;
        updatedDetail.unit_price = parseFloat(procedure.est_cost) || 0;
        if (!updatedDetail.description) {
          updatedDetail.description = procedure.name;
        }
      }

      // If discount is cleared, clear discount_reason
      if ((field === 'discount_amount' || field === 'discount_percentage') && !value) {
        updatedDetail.discount_reason = '';
      }

      // Validate that discount + insurance doesn't exceed subtotal
      const subtotal = updatedDetail.unit_price * updatedDetail.quantity;
      if (subtotal > 0 && (field === 'discount_amount' || field === 'discount_percentage' || field === 'insurance_cover_amount')) {
        let discountAmount = 0;
        let insuranceAmount = updatedDetail.insurance_cover_amount || 0;

        // Calculate discount amount based on type
        if (field === 'discount_percentage') {
          console.log(value, subtotal)
          discountAmount = subtotal * ((value || 0) / 100);
          console.log(discountAmount)
        } else if (field === 'discount_amount') {
          discountAmount = value || 0;
        } else {
          // Calculate existing discount
          if (updatedDetail.discount_percentage) {
            discountAmount = subtotal * (updatedDetail.discount_percentage / 100);
          } else if (updatedDetail.discount_amount) {
            discountAmount = updatedDetail.discount_amount;
          }
        }

        // Update insurance if that's what changed
        if (field === 'insurance_cover_amount') {
          insuranceAmount = value || 0;
        }

        // Check if total exceeds subtotal
        const totalDeduction = discountAmount + insuranceAmount;
        if (totalDeduction > subtotal) {
          // Cap the value to not exceed subtotal
          const maxAllowed = subtotal - (field === 'insurance_cover_amount' ? discountAmount : insuranceAmount);

          if (field === 'discount_percentage') {
            updatedDetail.discount_percentage = Math.min(value || 0, (maxAllowed / subtotal) * 100);
            toast.error(t('errors.discount_insurance_exceed'));
          } else if (field === 'discount_amount') {
            updatedDetail.discount_amount = Math.min(value || 0, maxAllowed);
            toast.error(t('errors.discount_insurance_exceed'));
          } else if (field === 'insurance_cover_amount') {
            updatedDetail.insurance_cover_amount = Math.min(value || 0, maxAllowed);
            toast.error(t('errors.discount_insurance_exceed'));
          }
        }
      }

      return updatedDetail;
    }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!visit) return;

    const hasValidDetails = details.some(detail =>
      detail.procedure_id && detail.unit_price > 0
    );

    if (!hasValidDetails) {
      setError(t('errors.add_valid_detail'));
      return;
    }

    // Validate discount reasons
    const invalidDetails = details.filter(detail =>
      (detail.discount_amount || detail.discount_percentage) && !detail.discount_reason
    );
    if (invalidDetails.length > 0) {
      setError(t('errors.provide_discount_reason'));
      return;
    }

    // Validate down payment
    if (paymentType === 'installment' && downPayment >= totalAmount) {
      setError(t('errors.down_payment_exceed'));
      return;
    }

    // Validate payment method for down payment
    if (paymentType === 'installment' && downPayment > 0 && !installmentPlan.payment_method) {
      setError(t('errors.select_payment_method'));
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const clinicId = visit.appointment?.clinic_id || null;

      const invoiceData: CreateInvoiceData = {
        patient_id: visit.patient.id,
        visit_id: visit.id,
        clinic_id: clinicId,
        payment_type: paymentType,
        details: details.map(detail => {
          const { procedure_id, discount_reason, discount_amount, discount_percentage, ...detailWithoutProcedure } = detail;
          const discountData: any = {};

          if (discount_amount && discount_amount > 0) {
            discountData.discount_amount = discount_amount;
            discountData.discount_reason = discount_reason;
          } else if (discount_percentage && discount_percentage > 0) {
            discountData.discount_percentage = discount_percentage;
            discountData.discount_reason = discount_reason;
          }

          return {
            ...detailWithoutProcedure,
            procedure_id: procedure_id ? (procedure_id as any).id || procedure_id : null,
            ...discountData
          };
        }).filter(detail => detail.procedure_id && detail.unit_price > 0),
      };

      if (paymentType === 'direct') {
        invoiceData.payment_method = paymentMethod;
      } else {
        invoiceData.down_payment = downPayment;
        invoiceData.installment_plan = {
          num_installments: installmentPlan.num_installments,
          start_date: installmentPlan.start_date,
          frequency: installmentPlan.frequency,
          payment_method: downPayment > 0 ? (installmentPlan.payment_method as 'cash' | 'online' | 'tabby' | 'card' | undefined) : undefined,
        };
      }

      const invoice = await invoicesRepository.createInvoice(invoiceData);
      toast.success(t('invoice_created'));
      onSuccess(invoice);
      handleClose();
    } catch (error) {
      console.error('Failed to create invoice:', error);
      setError(error instanceof Error ? error.message : t('errors.create_failed'));
    } finally {
      setIsSubmitting(false);
    }
  }, [visit, paymentType, paymentMethod, details, installmentPlan, downPayment, totalAmount, onSuccess]);

  const handleClose = useCallback(() => {
    setPaymentType('direct');
    setPaymentMethod('cash');
    setDetails([{
      procedure_id: undefined,
      description: '',
      unit_price: 0,
      quantity: 1,
    }]);
    setInstallmentPlan({
      num_installments: 2,
      start_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      frequency: 'monthly',
      payment_method: undefined,
    });
    setDownPayment(0);
    setError('');
    onClose();
  }, [onClose]);

  if (!visit) return null;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('create_invoice')}</DialogTitle>
          <DialogDescription>
            {t('create_invoice_for')} {visit.patient.first_name} {visit.patient.last_name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {error && (
            <div className="bg-destructive/15 text-destructive px-4 py-3 rounded-md flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <Tabs value={paymentType} onValueChange={(value) => setPaymentType(value as 'direct' | 'installment')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="direct">{t('direct_payment')}</TabsTrigger>
              <TabsTrigger value="installment">{t('installment_plan')}</TabsTrigger>
            </TabsList>

            <TabsContent value="direct" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t('payment_method')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <PaymentMethodSelector
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="installment" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t('installment_plan')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="num-installments">{t('number_of_installments')}</Label>
                      <Input
                        id="num-installments"
                        type="number"
                        min="2"
                        max="24"
                        value={installmentPlan.num_installments}
                        onChange={(e) => setInstallmentPlan(prev => ({
                          ...prev,
                          num_installments: parseInt(e.target.value) || 2
                        }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="frequency">{t('frequency')}</Label>
                      <Select
                        value={installmentPlan.frequency}
                        onValueChange={(value: any) => setInstallmentPlan(prev => ({ ...prev, frequency: value }))}
                      >
                        <SelectTrigger id="frequency">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weekly">{t('frequencies.weekly')}</SelectItem>
                          <SelectItem value="monthly">{t('frequencies.monthly')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="start-date">{t('start_date')}</Label>
                    <Input
                      id="start-date"
                      type="date"
                      min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                      value={installmentPlan.start_date}
                      onChange={(e) => setInstallmentPlan(prev => ({ ...prev, start_date: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="down-payment">{t('down_payment_optional')}</Label>
                    <Input
                      id="down-payment"
                      type="number"
                      min="0"
                      max={totalAmount}
                      step="0.01"
                      value={downPayment}
                      onChange={(e) => setDownPayment(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                    />
                    {downPayment > 0 && totalAmount > 0 && (
                      <p className="text-sm text-muted-foreground">
                        {t('remaining_to_installment')} {money(totalAmount - downPayment)}
                      </p>
                    )}
                  </div>

                  {downPayment > 0 && (
                    <div className="space-y-2">
                      <PaymentMethodSelector
                        value={installmentPlan.payment_method as any || 'cash'}
                        onChange={(value) => setInstallmentPlan(prev => ({ ...prev, payment_method: value }))}
                        label={t('down_payment_method')}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Invoice Details Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{t('invoice_details')}</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addDetail}>
                <Plus className="w-4 h-4 mr-2" />
                {t('add_item')}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {details.map((detail, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium">{t('item')} {index + 1}</h4>
                    {details.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDetail(index)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t('procedure')}</Label>
                      <ProcedureSelect
                        value={detail.procedure_id as any}
                        onChange={(value) => updateDetail(index, 'procedure_id', value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t('unit_price')}</Label>
                      <MoneyInput disabled value={detail.unit_price} onChange={(value) => updateDetail(index, 'unit_price', value)} />
                    </div>

                    <div className="space-y-2">
                      <Label>{t('quantity')}</Label>
                      <Input
                        type="number"
                        min="1"
                        value={detail.quantity}
                        onChange={(e) => updateDetail(index, 'quantity', parseInt(e.target.value) || 1)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t('discount_amount')}</Label>
                      <MoneyInput
                        value={detail.discount_amount || 0}
                        onChange={(value) => updateDetail(index, 'discount_amount', value)}
                        disabled={!!detail.discount_percentage}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t('discount_percentage')}</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={detail.discount_percentage || ''}
                        onChange={(e) => updateDetail(index, 'discount_percentage', parseFloat(e.target.value) || undefined)}
                        disabled={!!detail.discount_amount}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t('insurance_cover')}</Label>
                      <MoneyInput
                        value={detail.insurance_cover_amount || 0}
                        onChange={(value) => updateDetail(index, 'insurance_cover_amount', value)}
                      />
                    </div>
                  </div>

                  {(detail.discount_amount || detail.discount_percentage) && (
                    <div className="space-y-2">
                      <Label>{t('discount_reason_required')}</Label>
                      <Textarea
                        value={detail.discount_reason || ''}
                        onChange={(e) => updateDetail(index, 'discount_reason', e.target.value)}
                        placeholder={t('discount_reason_placeholder')}
                        rows={2}
                        className={!detail.discount_reason ? 'border-destructive' : ''}
                      />
                    </div>
                  )}


                  {/* Show allocation breakdown if discount or insurance is applied */}
                  {((detail.discount_amount || detail.discount_percentage || detail.insurance_cover_amount) && detail.unit_price > 0) && (
                    <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                      <div className="flex justify-between">
                        <span>{t('original_price')}</span>
                        <span>{money(detail.unit_price * detail.quantity)}</span>
                      </div>
                      {(detail.discount_amount || detail.discount_percentage) && (
                        <div className="flex justify-between">
                          <span>{t('discount')} {detail.discount_percentage ? `(${detail.discount_percentage}%)` : ''}:</span>
                          <span>-{money(detail.discount_percentage
                            ? (detail.unit_price * detail.quantity) * (detail.discount_percentage / 100)
                            : detail.discount_amount || 0
                          )}</span>
                        </div>
                      )}
                      {detail.insurance_cover_amount && (
                        <div className="flex justify-between">
                          <span>{t('insurance_cover')}:</span>
                          <span>-{money(detail.insurance_cover_amount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-medium border-t border-border pt-1 mt-1">
                        <span>{t('remaining')}</span>
                        <span>{money((() => {
                          const subtotal = detail.unit_price * detail.quantity;
                          const discount = detail.discount_percentage
                            ? subtotal * (detail.discount_percentage / 100)
                            : (detail.discount_amount || 0);
                          const insurance = detail.insurance_cover_amount || 0;
                          return Math.max(0, subtotal - discount - insurance);
                        })())}</span>
                      </div>
                    </div>
                  )}


                  <div className="text-sm font-medium text-right">
                    {t('subtotal')} {money((() => {
                      const subtotal = detail.unit_price * detail.quantity;
                      let discountAmount = 0;
                      if (detail.discount_percentage) {
                        discountAmount = subtotal * (detail.discount_percentage / 100);
                      } else if (detail.discount_amount) {
                        discountAmount = detail.discount_amount;
                      }
                      return subtotal - discountAmount - (detail.insurance_cover_amount || 0);
                    })())}
                  </div>
                </div>
              ))}

              {/* Total Amount Display */}
              <div className="mt-6 rounded-lg border-2 border-primary/20 bg-primary/5 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">{t('total_amount')}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {details.length} {details.length === 1 ? t('item') : t('items')}
                  </span>
                </div>
                
                <div className="mt-3 text-3xl font-bold text-foreground">
                  {money(totalAmount)}
                </div>

                {paymentType === 'installment' && downPayment > 0 && (
                  <div className="mt-4 space-y-2 border-t pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('down_payment')}</span>
                      <span className="font-medium">{money(downPayment)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('to_be_financed')}</span>
                      <span className="font-medium">{money(totalAmount - downPayment)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {t('per_installment')} ({installmentPlan.num_installments}x)
                      </span>
                      <span className="font-semibold text-primary">
                        {money((totalAmount - downPayment) / installmentPlan.num_installments)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            {tCommon('cancel')}
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t('creating') : t('create_invoice')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ProcedureSelect from '@/components/form/procedureSelect';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Plus, Trash2, DollarSign, Calendar } from 'lucide-react';
import { AppointmentApiResponse } from '@/types/appointments';
import { CreateInvoiceData, InvoiceDetail, InstallmentPlan } from '@/types/billing';
import { invoicesRepository } from '@/lib/repositories';
import { money } from '@/lib/utils';
import { toast } from 'sonner';
import { DatePicker } from '../ui/date-picker';
import { FormDatePicker } from '../ui/form-date-picker';

interface CreateInvoiceDialogProps {
  appointment: AppointmentApiResponse | null;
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
  appointment,
  open,
  onClose,
  onSuccess
}: CreateInvoiceDialogProps) {
  const [paymentType, setPaymentType] = useState<'cash' | 'installment'>('cash');
  const [details, setDetails] = useState<InvoiceDetail[]>([
    {
      procedure_id: undefined,
      description: '',
      unit_price: 0,
      quantity: 1,
      appointment_id: appointment?.id
    }
  ]);
  const [installmentPlan, setInstallmentPlan] = useState<InstallmentPlan>({
    num_installments: 3,
    start_date: new Date().toISOString().split('T')[0],
    frequency: 'monthly'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = useMemo(() => {
    return details.reduce((total, detail) => {
      const subtotal = detail.unit_price * detail.quantity;
      const discountAmount = detail.discount_amount || 0;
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
      appointment_id: appointment?.id
    }]);
  }, [appointment?.id]);

  const removeDetail = useCallback((index: number) => {
    setDetails(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateDetail = useCallback((index: number, field: keyof InvoiceDetail, value: any) => {
    setDetails(prev => prev.map((detail, i) => {
      if (i !== index) return detail;

      const updatedDetail = { ...detail, [field]: value };

      // Handle procedure selection - update unit price from procedure fee
      if (field === 'procedure_id' && value) {
        const procedure = value as Procedure;
        updatedDetail.unit_price = parseFloat(procedure.est_cost) || 0;
        // Clear discount fields when procedure changes
        updatedDetail.discount_amount = undefined;
        updatedDetail.discount_percentage = undefined;
      }

      // Handle discount amount - don't auto-calculate percentage
      if (field === 'discount_amount') {
        // Clear percentage when amount is set
        updatedDetail.discount_percentage = undefined;
      }

      // Handle discount percentage - don't auto-calculate amount
      if (field === 'discount_percentage') {
        // Clear amount when percentage is set
        updatedDetail.discount_amount = undefined;
      }

      return updatedDetail;
    }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!appointment) return;

    const hasValidDetails = details.some(detail =>
      detail.procedure_id && detail.unit_price > 0
    );

    if (!hasValidDetails) {
      setError('Please add at least one valid invoice detail');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const invoiceData: CreateInvoiceData = {
        patient_id: appointment.patient.id,
        clinic_id: appointment.clinic_id,
        payment_type: paymentType,
        details: details.map(detail => {
          const { discount_amount, discount_percentage, procedure_id, ...detailWithoutDiscount } = detail;
          const discountData = discount_amount ? { discount_amount } : 
                              discount_percentage ? { discount_percentage } : {};
          
          const item = {
            ...detailWithoutDiscount,
            procedure_id: procedure_id ? (procedure_id as any).id : null,
            ...discountData
          };

          delete item.description;

          return item;
        }).filter(detail => detail.procedure_id && detail.unit_price > 0),
        ...(paymentType === 'installment' && { installment_plan: installmentPlan })
      };

      const invoice = await invoicesRepository.createInvoice(invoiceData);
      toast.success('Invoice created successfully');
      onSuccess(invoice);
      handleClose();
    } catch (error) {
      console.error('Failed to create invoice:', error);
      setError(error instanceof Error ? error.message : 'Failed to create invoice');
    } finally {
      setIsSubmitting(false);
    }
  }, [appointment, paymentType, details, installmentPlan, onSuccess]);

  const handleClose = useCallback(() => {
    setPaymentType('cash');
    setDetails([{
      procedure_id: undefined,
      description: '',
      unit_price: 0,
      quantity: 1,
      appointment_id: appointment?.id
    }]);
    setInstallmentPlan({
      num_installments: 3,
      start_date: new Date().toISOString().split('T')[0],
      frequency: 'monthly'
    });
    setError('');
    onClose();
  }, [appointment?.id, onClose]);

  if (!appointment) return null;

  const patientName = `${appointment.patient.first_name} ${appointment.patient.last_name}`;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Invoice</DialogTitle>
          <DialogDescription>
            Create an invoice for {patientName} - {appointment.reason}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="space-y-6">
          {/* Payment Type Selection */}
          <Tabs value={paymentType} onValueChange={(value) => setPaymentType(value as 'cash' | 'installment')}>
            <TabsList>
              <TabsTrigger value="cash" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Cash Payment
              </TabsTrigger>
              <TabsTrigger value="installment" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Installment Plan
              </TabsTrigger>
            </TabsList>

            <TabsContent value="installment" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Installment Plan Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2 w-full">
                      <Label htmlFor="numInstallments">Number of Installments</Label>
                      <Input
                        id="numInstallments"
                        type="number"
                        className='w-full'
                        min="2"
                        max="24"
                        value={installmentPlan.num_installments}
                        onChange={(e) => setInstallmentPlan(prev => ({
                          ...prev,
                          num_installments: parseInt(e.target.value) || 3
                        }))}
                      />
                    </div>
                    <div className="space-y-2 w-full">
                      <Label htmlFor="startDate">Start Date</Label>
                      <FormDatePicker
                        value={installmentPlan.start_date ? new Date(installmentPlan.start_date) : undefined}
                        onChange={(date) => setInstallmentPlan(prev => ({
                          ...prev,
                          start_date: date?.toISOString().split('T')[0] || ''
                        }))}
                        placeholder="Select expiry date"
                      />
                    </div>
                    <div className="space-y-2 w-full">
                      <Label htmlFor="frequency">Frequency</Label>
                      <Select
                        value={installmentPlan.frequency}
                        onValueChange={(value: 'weekly' | 'monthly' | 'quarterly' | 'yearly') =>
                          setInstallmentPlan(prev => ({ ...prev, frequency: value }))
                        }
                      >
                        <SelectTrigger className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="yearly">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Invoice Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                Invoice Details
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDetail}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Detail
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {details.map((detail, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Detail #{index + 1}</h4>
                    {details.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeDetail(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`procedure-${index}`}>Procedure</Label>
                      <ProcedureSelect
                        value={detail.procedure_id || null}
                        onChange={(procedure) => updateDetail(index, 'procedure_id', procedure)}
                        placeholder="Select procedure"
                        allowNone={false}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`unitPrice-${index}`}>Unit Price</Label>
                      <div className="relative">
                        <Input
                          id={`unitPrice-${index}`}
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={detail.unit_price}
                          disabled={true}
                          className="pr-16 bg-muted"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
                          KWD
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`quantity-${index}`}>Quantity</Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        value={detail.quantity}
                        onChange={(e) => updateDetail(index, 'quantity', parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`discountAmount-${index}`}>Discount Amount</Label>
                      <div className="relative">
                        <Input
                          id={`discountAmount-${index}`}
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={detail.discount_amount || ''}
                          onChange={(e) => updateDetail(index, 'discount_amount', parseFloat(e.target.value) || 0)}
                          className="pr-16"
                          disabled={!!detail.discount_percentage}
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
                          KWD
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`discountPercentage-${index}`}>Discount %</Label>
                      <Input
                        id={`discountPercentage-${index}`}
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        placeholder="0.0"
                        value={detail.discount_percentage || ''}
                        onChange={(e) => updateDetail(index, 'discount_percentage', parseFloat(e.target.value) || 0)}
                        className="pr-8"
                        disabled={!!detail.discount_amount}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`insuranceCover-${index}`}>Insurance Cover</Label>
                      <div className="relative">
                        <Input
                          id={`insuranceCover-${index}`}
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={detail.insurance_cover_amount || ''}
                          onChange={(e) => updateDetail(index, 'insurance_cover_amount', parseFloat(e.target.value) || 0)}
                          className="pr-16"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
                          KWD
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subtotal for this detail */}
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-sm font-medium">Subtotal:</span>
                    <span className="text-sm font-medium">
                      {money((detail.unit_price * detail.quantity) - (detail.discount_amount || 0) - (detail.insurance_cover_amount || 0))}
                    </span>
                  </div>
                  {detail.discount_amount && detail.discount_amount > 0 && (
                    <div className="text-xs text-muted-foreground">
                      Discount: {money(detail.discount_amount)}
                    </div>
                  )}
                  {detail.discount_percentage && detail.discount_percentage > 0 && (
                    <div className="text-xs text-muted-foreground">
                      Discount: {detail.discount_percentage.toFixed(1)}%
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Total Amount - Integrated Display */}
          <div className="bg-muted/50 rounded-lg p-6">
            <div className="flex justify-between items-center text-xl font-semibold">
              <span>Total Amount:</span>
              <span className="text-primary">{money(totalAmount)}</span>
            </div>
            {paymentType === 'installment' && (
              <div className="flex justify-between items-center text-sm text-muted-foreground mt-2">
                <span>Per Installment ({installmentPlan.num_installments} installments):</span>
                <span>{money(totalAmount / installmentPlan.num_installments)}</span>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            {isSubmitting ? 'Creating...' : 'Create Invoice'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

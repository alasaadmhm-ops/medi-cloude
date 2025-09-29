'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, DollarSign, X, Settings, Receipt } from 'lucide-react';
import { AppointmentApiResponse } from '@/types/appointments';
import { appointmentsRepository } from '@/lib/repositories';

interface AppointmentStatusDialogProps {
  appointment: AppointmentApiResponse | null;
  open: boolean;
  onClose: () => void;
  onStatusUpdated: (updatedAppointment: AppointmentApiResponse) => void;
  onMoreOptions: () => void;
  onInvoice: () => void;
}

export default function AppointmentStatusDialog({
  appointment,
  open,
  onClose,
  onStatusUpdated,
  onMoreOptions,
  onInvoice
}: AppointmentStatusDialogProps) {
  const [paidAmount, setPaidAmount] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  const canUpdateStatus = useMemo(() => {
    if (!appointment) return false;
    return appointment.status !== 'paid' && appointment.status !== 'cancelled';
  }, [appointment]);

  const isScheduled = useMemo(() => {
    if (!appointment) return false;
    return appointment.status === 'scheduled';
  }, [appointment]);

  const handlePayment = useCallback(async () => {
    if (!appointment || !paidAmount) return;

    const amount = parseFloat(paidAmount);
    if (isNaN(amount) || amount < 0) {
      setError('Please enter a valid amount (minimum 0)');
      return;
    }

    setIsUpdating(true);
    setError('');

    try {
      const updatedAppointment = await appointmentsRepository.updateAppointmentStatus(
        appointment.id,
        { status: 'completed', paid_amount: amount }
      );
      onStatusUpdated(updatedAppointment);
      handleClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to update payment status');
    } finally {
      setIsUpdating(false);
    }
  }, [appointment, paidAmount, onStatusUpdated]);

  const handleCancellation = useCallback(async () => {
    if (!appointment || !cancellationReason.trim()) return;

    setIsUpdating(true);
    setError('');

    try {
      const updatedAppointment = await appointmentsRepository.updateAppointmentStatus(
        appointment.id,
        { status: 'cancelled', cancellation_reason: cancellationReason.trim() }
      );
      onStatusUpdated(updatedAppointment);
      handleClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to cancel appointment');
    } finally {
      setIsUpdating(false);
    }
  }, [appointment, cancellationReason, onStatusUpdated]);

  const handleClose = useCallback(() => {
    setPaidAmount('');
    setCancellationReason('');
    setError('');
    onClose();
  }, [onClose]);

  const handleMoreOptions = useCallback(() => {
    handleClose();
    onMoreOptions();
  }, [handleClose, onMoreOptions]);

  const handleInvoice = useCallback(() => {
    handleClose();
    onInvoice();
  }, [handleClose, onInvoice]);

  const patientName = useMemo(() => {
    if (!appointment) return '';
    return `${appointment.patient.first_name} ${appointment.patient.last_name}`;
  }, [appointment]);

  if (!appointment) return null;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Appointment Actions
          </DialogTitle>
          <DialogDescription>
            {patientName} - {appointment.reason}
            <br />
            <span className="text-xs text-muted-foreground">
              Status: <span className="font-medium capitalize">{appointment.status}</span>
            </span>
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="space-y-4">
          {canUpdateStatus && (
            <>
              {/* Payment Section - Only for scheduled appointments */}
              {isScheduled && (
                <div className="space-y-3 p-4 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <Label className="text-sm font-medium">Mark as Paid</Label>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paidAmount" className="text-xs">
                      Amount Paid
                    </Label>
                    <Input
                      id="paidAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Enter amount"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      disabled={isUpdating}
                    />
                  </div>
                  <Button
                    onClick={handlePayment}
                    disabled={isUpdating || !paidAmount}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    {isUpdating ? 'Processing...' : 'Mark as Paid'}
                  </Button>
                </div>
              )}

              {/* Cancellation Section - Always available for non-cancelled/non-paid appointments */}
              <div className="space-y-3 p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <X className="h-4 w-4 text-red-600" />
                  <Label className="text-sm font-medium">Cancel Appointment</Label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cancellationReason" className="text-xs">
                    Cancellation Reason
                  </Label>
                  <Textarea
                    id="cancellationReason"
                    placeholder="Enter reason for cancellation"
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    disabled={isUpdating}
                    rows={2}
                  />
                </div>
                <Button
                  onClick={handleCancellation}
                  disabled={isUpdating || !cancellationReason.trim()}
                  variant="destructive"
                  className="w-full"
                >
                  {isUpdating ? 'Processing...' : 'Cancel Appointment'}
                </Button>
              </div>
            </>
          )}

          {!canUpdateStatus && (
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground">
                This appointment is already {appointment.status}. 
                No status updates available.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleInvoice}
              disabled={isUpdating}
              className="flex items-center gap-2"
            >
              <Receipt className="h-4 w-4" />
              Invoice
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleMoreOptions}
              disabled={isUpdating}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              More Options
            </Button>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isUpdating}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

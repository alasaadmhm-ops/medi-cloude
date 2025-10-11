'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Settings, Receipt, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { AppointmentApiResponse } from '@/types/appointments';
import { appointmentsRepository } from '@/lib/repositories';
import { Appointment } from './types';

interface AppointmentStatusDialogProps {
  appointment: AppointmentApiResponse | null;
  open: boolean;
  onClose: () => void;
  onStatusUpdated: (updatedAppointment: AppointmentApiResponse) => void;
  onMoreOptions: () => void;
  onInvoice: (appointment: AppointmentApiResponse) => void;
  loadingVisit: boolean;
}

export default function AppointmentStatusDialog({
  appointment,
  open,
  onClose,
  onStatusUpdated,
  onMoreOptions,
  onInvoice,
  loadingVisit
}: AppointmentStatusDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (appointment) {
      setSelectedStatus(appointment.status);
      if (appointment.status !== 'cancelled') {
        setCancellationReason('');
      } else if (appointment.cancellation_reason) {
        setCancellationReason(appointment.cancellation_reason);
      }
    }
  }, [appointment]);

  const handleClose = useCallback(() => {
    setCancellationReason('');
    setError('');
    setSelectedStatus(null);
    onClose();
  }, [onClose]);

  const handleUpdateStatus = useCallback(async () => {
    if (!appointment || !selectedStatus) return;

    if (selectedStatus === 'cancelled' && !cancellationReason.trim()) {
      toast.error('Cancellation reason is required.');
      return;
    }

    setIsUpdating(true);
    setError('');

    try {
      let updateData: any;
      
      switch (selectedStatus) {
        case 'scheduled':
          updateData = { status: 'scheduled' as const };
          break;
        case 'confirmed':
          updateData = { status: 'confirmed' as const };
          break;
        case 'completed':
          updateData = { status: 'completed' as const };
          break;
        case 'cancelled':
          updateData = { status: 'cancelled' as const, cancellation_reason: cancellationReason.trim() };
          break;
        case 'no_show':
          updateData = { status: 'no_show' as const };
          break;
        case 'no_answer':
          updateData = { status: 'no_answer' as const };
          break;
        default:
          throw new Error('Invalid status');
      }

      const updatedAppointment = await appointmentsRepository.updateAppointmentStatus(
        appointment.id,
        updateData
      );
      
      onStatusUpdated(updatedAppointment);
      toast.success('Appointment status updated successfully.');
      handleClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update appointment status. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsUpdating(false);
    }
  }, [appointment, selectedStatus, cancellationReason, onStatusUpdated, handleClose]);

  const handleMoreOptions = useCallback(() => {
    handleClose();
    onMoreOptions();
  }, [handleClose, onMoreOptions]);

  const handleInvoice = useCallback(() => {
    if (!appointment?.clinic_id) {
      toast.error('Appointment must have a clinic');
      return;
    }
    onInvoice(appointment);
  }, [appointment, onInvoice]);

  const handleWhatsAppReminder = useCallback(() => {
    toast.info("WhatsApp is not configured yet.");
  }, []);

  const isUpdateDisabled = useMemo(() => {
    if (!selectedStatus || isUpdating) return true;
    if (selectedStatus === 'cancelled' && !cancellationReason.trim()) return true;
    return false;
  }, [selectedStatus, cancellationReason, isUpdating]);

  const patientName = useMemo(() => {
    if (!appointment) return '';
    return `${appointment.patient.first_name} ${appointment.patient.last_name || ''}`;
  }, [appointment]);

  const hasVisit = useMemo(() => {
    return appointment?.visit !== undefined && appointment?.visit !== null;
  }, [appointment]);

  if (!appointment) return null;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-xl">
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
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={selectedStatus || undefined}
              onValueChange={setSelectedStatus}
              disabled={isUpdating || loadingVisit}
            >
              <SelectTrigger className='w-full' id="status">
                <SelectValue placeholder="Select Status..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="no_answer">No Answer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedStatus === 'cancelled' && (
            <div className="space-y-2">
              <Label htmlFor="cancellationReason">Cancellation Reason</Label>
              <Input
                id="cancellationReason"
                placeholder="Enter reason for cancellation"
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                disabled={isUpdating || loadingVisit}
                required
              />
            </div>
          )}

          <Button
            onClick={handleUpdateStatus}
            disabled={isUpdateDisabled || loadingVisit}
            className="w-full"
          >
            {isUpdating ? 'Updating...' : 'Update Status'}
          </Button>
        </div>

        <DialogFooter className="flex justify-between">
          <div className={`grid ${hasVisit ? 'grid-cols-2' : 'grid-cols-3'} gap-2 w-full`}>
            <Button
              type="button"
              variant="outline"
              onClick={handleWhatsAppReminder}
              disabled={isUpdating || loadingVisit}
              className="flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Send Reminder
            </Button>
            {hasVisit && (
              <Button
                type="button"
                variant="outline"
                onClick={handleInvoice}
                disabled={isUpdating || loadingVisit}
                className="flex items-center gap-2"
              >
                <Receipt className="h-4 w-4" />
                Invoice
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleMoreOptions}
              disabled={isUpdating || loadingVisit}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              More Options
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isUpdating || loadingVisit}
            >
              Done
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AlertTriangle, Settings, Receipt, MessageCircle, Download, Loader2, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { AppointmentApiResponse } from '@/types/appointments';
import { appointmentsRepository } from '@/lib/repositories';
import { Appointment } from './types';
import { Invoice } from '@/types/billing';
import { invoicesRepository } from '@/lib/repositories/billing.repository';
import Cookies from 'js-cookie';
import { useTranslations } from 'next-intl';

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
  const t = useTranslations('appointmentSchedule');
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<number | null>(null);
  const [invoicesOpen, setInvoicesOpen] = useState(false);

  useEffect(() => {
    if (appointment) {
      setSelectedStatus(appointment.status);
      if (appointment.status !== 'cancelled') {
        setCancellationReason('');
      } else if (appointment.cancellation_reason) {
        setCancellationReason(appointment.cancellation_reason);
      }

      // Load invoices if visit exists
      if (appointment.visit?.id) {
        loadInvoices(appointment.visit.id);
      } else {
        setInvoices([]);
      }
    }
  }, [appointment]);

  const loadInvoices = async (visitId: number) => {
    setLoadingInvoices(true);
    try {
      // Fetch invoices filtered by visit_id directly from the API
      const result = await invoicesRepository.getAllInvoices({
        visit_id: visitId,
        per_page: 100
      });

      setInvoices(result.data);
    } catch (error) {
      console.error('Failed to load invoices:', error);
      // Silently fail - not critical
    } finally {
      setLoadingInvoices(false);
    }
  };

  const handleClose = useCallback(() => {
    setCancellationReason('');
    setError('');
    setSelectedStatus(null);
    onClose();
  }, [onClose]);

  const handleUpdateStatus = useCallback(async () => {
    if (!appointment || !selectedStatus) return;

    if (selectedStatus === 'cancelled' && !cancellationReason.trim()) {
      toast.error(t('cancellation_reason_required'));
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
      toast.success(t('status_updated'));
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
    if (!appointment) {
      return;
    }
    onInvoice(appointment);
  }, [appointment, onInvoice]);

  const handleWhatsAppReminder = useCallback(() => {
    toast.info(t('whatsapp_not_configured'));
  }, [t]);

  const handleDownloadInvoice = async (invoiceId: number) => {
    setDownloadingInvoiceId(invoiceId);

    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || '/api';
      const url = `${baseURL}/billing/invoices/${invoiceId}/download?format=pdf`;
      const token = Cookies.get('auth_token');

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      });

      if (response.ok) {
        const blob = await response.blob();

        let filename = `invoice_${invoiceId}.pdf`;
        const contentDisposition = response.headers.get('Content-Disposition');
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+?)"?$/i);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const a = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        a.href = objectUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(objectUrl);

        toast.success(t('invoice_downloaded'));
      } else {
        let errorMessage = t('invoice_download_failed');
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          errorMessage = response.statusText || errorMessage;
        }
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Download error:', error);
      toast.error(t('download_error'));
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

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
            {t('appointment_actions')}
          </DialogTitle>
          <DialogDescription>
            {patientName}
            <br />
            <span className="text-xs text-muted-foreground">
              {t('status')}: <span className="font-medium capitalize">{appointment.status}</span>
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
            <Label htmlFor="status">{t('status')}</Label>
            <Select
              value={selectedStatus || undefined}
              onValueChange={setSelectedStatus}
              disabled={isUpdating || loadingVisit}
            >
              <SelectTrigger className='w-full' id="status">
                <SelectValue placeholder={t('select_status')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduled">{t('status_scheduled')}</SelectItem>
                <SelectItem value="confirmed">{t('status_confirmed')}</SelectItem>
                <SelectItem value="completed">{t('status_completed')}</SelectItem>
                <SelectItem value="cancelled">{t('status_cancelled')}</SelectItem>
                <SelectItem value="no_answer">{t('status_no_answer')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedStatus === 'cancelled' && (
            <div className="space-y-2">
              <Label htmlFor="cancellationReason">{t('cancellation_reason')}</Label>
              <Input
                id="cancellationReason"
                placeholder={t('cancellation_reason_placeholder')}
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
            {isUpdating ? t('updating') : t('update_status')}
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
              {t('send_reminder')}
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
                {t('invoice')}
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
              {t('more_options')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isUpdating || loadingVisit}
            >
              {t('done')}
            </Button>
          </div>
        </DialogFooter>

        {/* Invoices Section */}
        {hasVisit && (
          <Collapsible open={invoicesOpen} onOpenChange={setInvoicesOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center justify-between w-full p-2 hover:bg-accent"
              >
                <Label className="text-sm font-medium cursor-pointer">{t('visit_invoices')}</Label>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${invoicesOpen ? 'transform rotate-180' : ''
                    }`}
                />
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent className="space-y-2 pt-2">
              {loadingInvoices ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : invoices.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">{t('no_invoices')}</p>
              ) : (
                <div className="space-y-2">
                  {invoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium">{invoice.number}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadInvoice(invoice.id)}
                        disabled={downloadingInvoiceId === invoice.id}
                        className="flex items-center gap-2"
                      >
                        {downloadingInvoiceId === invoice.id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            {t('downloading')}
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" />
                            {t('download_pdf')}
                          </>
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        )}
      </DialogContent>
    </Dialog>
  );
}

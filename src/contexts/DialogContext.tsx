import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type DialogType = 'info' | 'success' | 'warning' | 'error' | 'confirm';

export interface DialogOptions {
  title?: string;
  type?: DialogType;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  variant?: 'destructive' | 'default';
}

interface DialogState {
  isOpen: boolean;
  isConfirm: boolean;
  message: string;
  title: string;
  type: DialogType;
  confirmText: string;
  cancelText: string;
  isDestructive: boolean;
}

export interface DialogContextType {
  alert: (message: string, options?: DialogOptions | string) => Promise<void>;
  confirm: (message: string, options?: DialogOptions | string) => Promise<boolean>;
  showAlert: (message: string, options?: DialogOptions | string) => Promise<void>;
  showConfirm: (message: string, options?: DialogOptions | string) => Promise<boolean>;
}

const DialogContext = createContext<DialogContextType | null>(null);

const DEFAULT_STATE: DialogState = {
  isOpen: false,
  isConfirm: false,
  message: '',
  title: '',
  type: 'info',
  confirmText: 'OK',
  cancelText: 'Cancel',
  isDestructive: false,
};

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dialogState, setDialogState] = useState<DialogState>(DEFAULT_STATE);
  const resolveRef = useRef<((value: any) => void) | null>(null);

  const alert = useCallback((message: string, options?: DialogOptions | string): Promise<void> => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      const opts: DialogOptions = typeof options === 'string' ? { title: options } : options || {};
      
      let inferredType: DialogType = opts.type || 'info';
      if (!opts.type) {
        if (message.includes('✅') || message.toLowerCase().includes('success')) inferredType = 'success';
        else if (message.toLowerCase().includes('error') || message.toLowerCase().includes('fail') || message.toLowerCase().includes('unable')) inferredType = 'error';
        else if (message.toLowerCase().includes('warn') || message.toLowerCase().includes('already')) inferredType = 'warning';
      }

      setDialogState({
        isOpen: true,
        isConfirm: false,
        message: message.replace(/^[✅⚠️❌ℹ️]\s*/, ''),
        title: opts.title || (inferredType === 'success' ? 'Success' : inferredType === 'error' ? 'Notice' : inferredType === 'warning' ? 'Warning' : 'Information'),
        type: inferredType,
        confirmText: opts.confirmText || 'OK',
        cancelText: '',
        isDestructive: false,
      });
    });
  }, []);

  const confirm = useCallback((message: string, options?: DialogOptions | string): Promise<boolean> => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      const opts: DialogOptions = typeof options === 'string' ? { title: options } : options || {};
      const isDelete = /delete|remove|reject|discard/i.test(message) || /delete|remove|reject|discard/i.test(opts.title || '');

      setDialogState({
        isOpen: true,
        isConfirm: true,
        message,
        title: opts.title || (isDelete ? 'Confirm Action' : 'Please Confirm'),
        type: opts.type || (isDelete ? 'warning' : 'confirm'),
        confirmText: opts.confirmText || (isDelete ? 'Delete' : 'Confirm'),
        cancelText: opts.cancelText || 'Cancel',
        isDestructive: opts.isDestructive ?? (opts.variant === 'destructive' ? true : undefined) ?? isDelete,
      });
    });
  }, []);

  const handleAction = () => {
    setDialogState((prev) => ({ ...prev, isOpen: false }));
    if (resolveRef.current) {
      if (dialogState.isConfirm) {
        resolveRef.current(true);
      } else {
        resolveRef.current(undefined);
      }
      resolveRef.current = null;
    }
  };

  const handleCancel = () => {
    setDialogState((prev) => ({ ...prev, isOpen: false }));
    if (resolveRef.current) {
      if (dialogState.isConfirm) {
        resolveRef.current(false);
      } else {
        resolveRef.current(undefined);
      }
      resolveRef.current = null;
    }
  };

  const renderIcon = () => {
    switch (dialogState.type) {
      case 'success':
        return <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400 shrink-0" />;
      case 'error':
        return <AlertCircle className="h-6 w-6 text-destructive shrink-0" />;
      case 'warning':
        return <AlertTriangle className="h-6 w-6 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'confirm':
        return <HelpCircle className="h-6 w-6 text-primary shrink-0" />;
      default:
        return <Info className="h-6 w-6 text-primary shrink-0" />;
    }
  };

  return (
    <DialogContext.Provider value={{ alert, confirm, showAlert: alert, showConfirm: confirm }}>
      {children}
      <AlertDialog open={dialogState.isOpen} onOpenChange={(open) => { if (!open) handleCancel(); }}>
        <AlertDialogContent className="sm:max-w-[440px] max-w-[calc(100vw-2rem)] p-6 rounded-2xl">
          <AlertDialogHeader>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-muted/80 shrink-0 mt-0.5">
                {renderIcon()}
              </div>
              <div className="space-y-1 text-left flex-1">
                <AlertDialogTitle className="text-lg font-semibold text-foreground">
                  {dialogState.title}
                </AlertDialogTitle>
                <AlertDialogDescription className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                  {dialogState.message}
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 sm:space-x-2">
            {dialogState.isConfirm && (
              <AlertDialogCancel onClick={handleCancel} className="min-h-[40px] px-4 font-medium">
                {dialogState.cancelText}
              </AlertDialogCancel>
            )}
            <AlertDialogAction
              onClick={handleAction}
              className={cn(
                "min-h-[40px] px-5 font-semibold transition-colors",
                dialogState.isDestructive
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              {dialogState.confirmText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DialogContext.Provider>
  );
};

export const useDialog = (): DialogContextType => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
};

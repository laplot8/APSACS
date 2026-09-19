import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * RequiredStar Component
 * Renders a consistent, accessible, high-contrast red asterisk for mandatory fields.
 */
export interface RequiredStarProps {
  className?: string;
  title?: string;
}

export const RequiredStar: React.FC<RequiredStarProps> = ({ 
  className = '', 
  title = 'Required field' 
}) => {
  return (
    <span 
      className={cn("text-red-500 dark:text-red-400 font-bold ml-1 inline-block select-none text-sm leading-none align-baseline", className)} 
      aria-hidden="true"
      title={title}
    >
      *
    </span>
  );
};

/**
 * FieldLabel Component
 * Accessible wrapper for form field labels with automatic required star or optional tag.
 */
export interface FieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  error?: string;
  className?: string;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  children,
  required = false,
  optional = false,
  error,
  className = '',
  ...props
}) => {
  return (
    <label
      className={cn(
        "text-xs sm:text-sm font-semibold mb-1.5 flex items-center text-foreground transition-colors",
        error && "text-destructive",
        className
      )}
      {...props}
    >
      <span>{children}</span>
      {required && <RequiredStar />}
      {optional && (
        <span className="text-xs font-normal text-muted-foreground ml-1.5 select-none">
          (Optional)
        </span>
      )}
    </label>
  );
};

/**
 * FieldError Component
 * Accessible inline error message with warning icon, connected to inputs via aria-describedby.
 */
export interface FieldErrorProps {
  error?: string | null;
  id?: string;
  className?: string;
}

export const FieldError: React.FC<FieldErrorProps> = ({
  error,
  id,
  className = ''
}) => {
  if (!error) return null;

  return (
    <p
      id={id}
      className={cn(
        "text-xs text-destructive dark:text-red-400 font-medium flex items-center gap-1.5 mt-1.5 animate-in fade-in slide-in-from-top-1 duration-200 leading-normal",
        className
      )}
      role="alert"
      aria-live="polite"
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-destructive dark:text-red-400" aria-hidden="true" />
      <span>{error}</span>
    </p>
  );
};

/**
 * Helper to smoothly scroll and focus the first invalid field on form submission.
 * Accepts an array of field IDs and an optional errors object to filter active errors.
 */
export function focusFirstInvalidField(
  fieldIdentifiers: string[],
  errorsRecord?: Record<string, any>
): void {
  if (!fieldIdentifiers || fieldIdentifiers.length === 0) return;

  const targetIds = errorsRecord
    ? fieldIdentifiers.filter((id) => {
        const simpleName = id.replace(/^(signup|signin|forgot)-/, '');
        return Boolean(errorsRecord[id] || errorsRecord[simpleName]);
      })
    : fieldIdentifiers;

  // Find the first matching element in the DOM
  for (const id of targetIds) {
    const el = document.getElementById(id) || document.querySelector(`[name="${id}"]`);
    if (el instanceof HTMLElement) {
      // Smooth scroll to center of viewport
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Delay focus slightly so scroll starts cleanly without jumping
      setTimeout(() => {
        el.focus({ preventScroll: true });
      }, 120);
      break;
    }
  }
}

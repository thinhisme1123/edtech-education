"use client";

import { forwardRef, InputHTMLAttributes } from "react";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, error, icon, className = "", id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        <div className="relative">
          {icon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            className={`w-full rounded-xl border bg-white py-3 text-slate-900 placeholder-slate-400 shadow-sm transition-all outline-none
              ${icon ? "pl-10 pr-4" : "px-4"}
              ${error
                ? "border-red-400 focus:ring-2 focus:ring-red-300"
                : "border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              }
              ${className}`}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <span>⚠</span> {error}
          </p>
        )}
      </div>
    );
  }
);

InputField.displayName = "InputField";

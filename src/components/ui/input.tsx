"use client";

import { ReactNode } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
  className?: string;
}

/**
 * Simple input component matching project styling conventions.
 * Falls back to native input if shadcn UI is not fully set up.
 */
export function Input({ placeholder = "Type a message...", className, ...props }: InputProps) {
  return (
    <input
      {...props}
      placeholder={placeholder}
      className={className}
    />
  );
}
"use client";

import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  wrapperClassName?: string;
};

/** Styled native select — matches hub dropdown look without custom menus. */
export function HubSelect({
  className,
  wrapperClassName,
  disabled,
  children,
  ...rest
}: Props) {
  return (
    <div
      className={
        wrapperClassName
          ? `pv-hub-select ${wrapperClassName}`
          : "pv-hub-select"
      }
      data-disabled={disabled ? "" : undefined}
    >
      <select
        {...rest}
        disabled={disabled}
        className={
          className ? `pv-hub-select-native ${className}` : "pv-hub-select-native"
        }
      >
        {children}
      </select>
      <ChevronDown size={16} aria-hidden className="pv-hub-select-chevron" />
    </div>
  );
}
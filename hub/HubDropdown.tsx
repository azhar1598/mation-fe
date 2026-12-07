"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type HubDropdownTriggerCtx = {
  open: boolean;
  toggle: () => void;
  close: () => void;
  buttonId: string;
  panelId: string;
};

type Props = {
  className?: string;
  panelClassName?: string;
  trigger: (ctx: HubDropdownTriggerCtx) => ReactNode;
  children: (close: () => void) => ReactNode;
};

export function HubDropdown({
  className,
  panelClassName,
  trigger,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((v) => !v), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, close]);

  const ctx: HubDropdownTriggerCtx = {
    open,
    toggle,
    close,
    buttonId,
    panelId,
  };

  return (
    <div
      ref={rootRef}
      className={className ? `pv-hub-dropdown ${className}` : "pv-hub-dropdown"}
    >
      {trigger(ctx)}
      {open ? (
        <div
          id={panelId}
          role="menu"
          aria-labelledby={buttonId}
          className={
            panelClassName
              ? `pv-hub-dropdown-panel ${panelClassName}`
              : "pv-hub-dropdown-panel"
          }
        >
          {children(close)}
        </div>
      ) : null}
    </div>
  );
}
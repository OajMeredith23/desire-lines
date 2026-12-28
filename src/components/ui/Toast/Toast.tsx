"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Toast as Radix } from "radix-ui";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "../IconButton";

export type ToastTone = "info" | "success" | "error";

export interface ToastMessage {
  title: string;
  description?: string;
  tone?: ToastTone;
}

const icons = {
  info: <Info aria-hidden className="size-5 shrink-0 text-text-muted" />,
  success: <CircleCheck aria-hidden className="size-5 shrink-0 text-success" />,
  error: <CircleAlert aria-hidden className="size-5 shrink-0 text-danger" />,
};

const ToastContext = createContext<((message: ToastMessage) => void) | null>(null);

/** Returns a function that shows a short message about something that just happened. */
export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast must be used inside <ToastProvider>");
  return show;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<(ToastMessage & { id: number })[]>([]);
  const nextId = useRef(0);

  const show = useCallback((message: ToastMessage) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { ...message, id }]);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      <Radix.Provider duration={6000}>
        {children}
        {toasts.map(({ id, title, description, tone = "info" }) => (
          <Radix.Root
            key={id}
            type={tone === "error" ? "foreground" : "background"}
            onOpenChange={(open) => {
              if (!open) setToasts((current) => current.filter((t) => t.id !== id));
            }}
            className={cn(
              "flex animate-enter items-start gap-3 rounded-lg border border-border bg-surface-raised p-3 shadow-overlay",
            )}
          >
            {icons[tone]}
            <div className="flex grow flex-col gap-0.5 text-sm">
              <Radix.Title className="font-medium">{title}</Radix.Title>
              {description && (
                <Radix.Description className="text-text-muted">
                  {description}
                </Radix.Description>
              )}
            </div>
            <Radix.Close asChild>
              <IconButton label="Dismiss" icon={<X aria-hidden />} size="sm" />
            </Radix.Close>
          </Radix.Root>
        ))}
        <Radix.Viewport className="fixed right-4 bottom-4 z-toast flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2" />
      </Radix.Provider>
    </ToastContext.Provider>
  );
}

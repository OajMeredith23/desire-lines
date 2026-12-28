"use client";

import { useState, useTransition } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export interface ForgetDevicesProps {
  onForget: () => Promise<void>;
}

/** Signs every device out, after asking. */
export function ForgetDevices({ onForget }: ForgetDevicesProps) {
  const [forgetting, start] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <Dialog
      title="Forget all devices?"
      description="Every device will ask for the passcode again, including this one. Your rides, favourites and notes stay as they are."
      trigger={
        <Button variant="ghost" size="sm" className="self-start">
          <LogOut aria-hidden className="size-4" />
          Forget all devices
        </Button>
      }
      footer={
        <Button
          variant="danger"
          loading={forgetting}
          onClick={() =>
            start(async () => {
              setFailed(false);
              await onForget().catch(() => setFailed(true));
            })
          }
        >
          Forget all devices
        </Button>
      }
    >
      {failed && (
        <p role="alert" className="text-sm text-danger">
          The devices could not be forgotten. Check that the app is still running.
        </p>
      )}
    </Dialog>
  );
}

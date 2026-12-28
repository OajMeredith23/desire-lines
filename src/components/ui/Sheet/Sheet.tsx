import { Dialog, type DialogProps } from "../Dialog";

export interface SheetProps extends Omit<DialogProps, "placement"> {
  /** `bottom` suits phones; `right` suits wider screens. */
  side?: "right" | "bottom";
}

/** A dialog attached to a screen edge, for longer content. */
export function Sheet({ side = "right", ...props }: SheetProps) {
  return <Dialog placement={side} {...props} />;
}

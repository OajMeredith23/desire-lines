import { Maximize, Minus, Plus } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";

export interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onShowAll: () => void;
}

export function MapControls({ onZoomIn, onZoomOut, onShowAll }: MapControlsProps) {
  return (
    <div role="group" aria-label="Map controls" className="flex flex-col gap-1">
      <IconButton variant="outline" label="Zoom in" icon={<Plus />} onClick={onZoomIn} />
      <IconButton
        variant="outline"
        label="Zoom out"
        icon={<Minus />}
        onClick={onZoomOut}
      />
      <IconButton
        variant="outline"
        label="Show all routes"
        icon={<Maximize />}
        onClick={onShowAll}
      />
    </div>
  );
}

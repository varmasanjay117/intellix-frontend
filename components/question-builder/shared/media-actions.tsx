import { AudioLines, ImagePlus, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

const mediaButtons = [
  { label: "Add image", icon: ImagePlus },
  { label: "Add video", icon: Video },
  { label: "Add audio", icon: AudioLines },
];

export function MediaActions() {
  return (
    <div className="flex flex-col gap-2">
      {mediaButtons.map((item) => {
        const Icon = item.icon;
        return (
          <Button
            key={item.label}
            type="button"
            variant="outline"
            size="icon-sm"
            className="rounded-full bg-white"
            aria-label={item.label}
          >
            <Icon />
          </Button>
        );
      })}
    </div>
  );
}

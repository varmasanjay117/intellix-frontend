import { Switch } from "@/components/ui/switch";

export function RequiredToggle({
  checked,
  onCheckedChange,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
      <span className="text-xs font-medium text-slate-600">Required</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

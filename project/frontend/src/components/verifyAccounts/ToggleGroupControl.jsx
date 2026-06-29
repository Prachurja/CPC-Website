import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function ToggleGroupControl({ items, value, onValueChange, ...props }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={value}
      onValueChange={onValueChange}
      {...props}
    >
      {Object.entries(items).map(([key, label]) => (
        <ToggleGroupItem className="data-[state=on]:bg-red-950" key={key} value={key}>
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
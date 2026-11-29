import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { CiCircleAlert } from "react-icons/ci";

// Collapsed rendering needs sidebar context (tooltip side/state); provide
// defaults so TabsSelect works outside a SidebarProvider too
const TabsSelectInner = ({ options, value, onValueChange, defaultValue, collapsed, ...rest }) => {
  const { state, isMobile } = useSidebar();

  if (collapsed) {
    const currentIndex = options.findIndex((option) => option.value === value);
    const currentOption = options[currentIndex];
    const nextOption = options[(currentIndex + 1) % options.length];

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onValueChange(nextOption.value)}
          >
            {currentOption.icon || <CiCircleAlert />}
          </Button>
        </TooltipTrigger>
        <TooltipContent
          side="right"
          align="center"
          hidden={state !== "collapsed" || isMobile}
        >
          Switch to {nextOption.label} Mode
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tabs value={value} onValueChange={onValueChange} defaultValue={defaultValue} {...rest}>
      <TabsList>
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.icon || <CiCircleAlert />}
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

export function TabsSelect(props) {
  return (
    <SidebarProvider>
      <TabsSelectInner {...props} />
    </SidebarProvider>
  );
}
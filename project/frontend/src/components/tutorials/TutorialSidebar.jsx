import { Link, useNavigate } from "react-router-dom";
import { TabsSelect } from "@/components/utils/TabsSelect";
import Loadable from "../utils/Loadable";
import { Button } from "../ui/button";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RxArrowTopRight } from "react-icons/rx";
import { FaPlus, FaCog, FaFile } from "react-icons/fa";
import { FaRankingStar } from "react-icons/fa6";
import { MdCheckBoxOutlineBlank } from "react-icons/md";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { GiTeacher } from "react-icons/gi";
import api from "@/utils/api";
import { useState, useEffect } from "react";

const SidebarCollapseTrigger = () => {
  const { open, toggleSidebar } = useSidebar();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
    >
      {open ? <PanelLeftClose /> : <PanelLeftOpen />}
    </Button>
  );
};

export const TutorialSidebar = ({ availableModes, mode, modeSelectOptions, onValueChange, tutorialId, tutorial, setTutorial, rank, loadRank }) => {
  const { open } = useSidebar();
  const levels = tutorial?.levels || [];
  const navigate = useNavigate()

  const [pendingAction, setPendingAction] = useState({})

  useEffect(() => {
    if (pendingAction?.type === "createLevel") {
      setPendingAction({})
      navigate(`/tutorials/${tutorialId}/${mode}/levels/${pendingAction.levelId}`)
    }
  }, [pendingAction])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row justify-end">
        <SidebarCollapseTrigger />
      </SidebarHeader>

      <SidebarContent>
        {availableModes && availableModes.length > 1 && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupContent className="flex justify-center">
                <TabsSelect options={modeSelectOptions} value={mode} onValueChange={onValueChange} collapsed={!open} />
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator />
          </>
        )}

        {mode === "teacher" && <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Create Level" onClick={async () => {
                  const res = await api.post(`/levels/${tutorialId}`, {}, { skipSuccessToast: true });
                  setTutorial(res.data.tutorial);
                  setPendingAction({type: "createLevel", levelId: res.data.tutorial.levels.at(-1)._id})
                }}>
                  <FaPlus />
                  <span>Create Level</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>}

        <SidebarGroup>
          <SidebarGroupLabel>Levels</SidebarGroupLabel>
          <SidebarGroupContent className={`overflow-y-auto ${mode === "teacher" ? "h-40" : "h-70"}`}>
            <SidebarMenu>
              {levels?.map(({_id, name}, index) => (
                <SidebarMenuItem key={_id}>
                  <SidebarMenuButton asChild tooltip={`Level ${index + 1}${name ? ` - ${name}` : ""}`} className="flex justify-between items-center">
                    <Link to={`/tutorials/${tutorialId}/${mode}/levels/${_id}`}>
                      <MdCheckBoxOutlineBlank />
                      <span>Level {index + 1}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {mode === "teacher" && <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings">
                  <Link to={`/tutorials/${tutorialId}/${mode}/settings`}>
                    <FaCog />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>}
      </SidebarContent>

      {(mode === "student" | mode === "teacher") &&
      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          <div className="px-2 py-1 text-xs text-sidebar-foreground/70 text-center group-data-[collapsible=icon]:hidden">
            <p>Unfinished work? No problem!</p>
            <p>Save your files here</p>
          </div>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Go to file management">
              <Link to={`/tutorials/${tutorialId}/${mode}/files`}>
                <FaFile />
                <span>Go to file management</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator />

        <SidebarMenu>
          <div className="px-2 py-1 text-xs text-sidebar-foreground/70 text-center group-data-[collapsible=icon]:hidden">
            <span className="inline-flex items-center gap-1">
              Your {mode === "teacher" && <GiTeacher className="size-3" />} rank on this tutorial:
            </span>
            <Loadable loadData={loadRank}>
              <span className="ml-1 font-semibold">{rank}</span>
            </Loadable>
          </div>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Go to tutorial leaderboard">
              <Link to={`/leaderboard/tutorials?tutorial=${tutorialId}&mode=${mode}`}>
                <FaRankingStar />
                <span>Go to tutorial leaderboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>}
    </Sidebar>
  );
};
import { useEffect, useState } from "react";
import { Outlet, useOutletContext, useNavigate, useParams, useMatch } from "react-router-dom";
import api from "@/utils/api";
import { useAuth } from "@/context/useAuth";
import { TutorialSidebar } from "./TutorialSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PiStudentBold } from "react-icons/pi";
import { GiTeacher } from "react-icons/gi";
import { IoPerson } from "react-icons/io5";

export const Mode = () => {
  const { mode, availableModes, tutorial, setTutorial } = useOutletContext();
  const { tutorialId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [rank, setRank] = useState("?");

  const options = availableModes?.map((m) => ({
    value: m,
    label: m.charAt(0).toUpperCase() + m.slice(1).toLowerCase(),
    icon: m === "student" ? <PiStudentBold /> : (m === "teacher" ? <GiTeacher /> : <IoPerson />)
  }));

  const onValueChange = (value) => {
    navigate(window.location.pathname.replace(`/${mode}/`, `/${value}/`));
  };

  const levelsMatch = useMatch("/tutorials/:tutorialId/:mode/levels/:levelId");
  const levelsIndexMatch = useMatch("/tutorials/:tutorialId/:mode/levels");
  const filesMatch = useMatch("/tutorials/:tutorialId/:mode/files");
  const settingsMatch = useMatch("/tutorials/:tutorialId/:mode/settings");

  useEffect(() => {
    let view;

    if (levelsMatch) {
      view = { section: "levels", levelId: levelsMatch.params.levelId, mode };
    } else if (levelsIndexMatch) {
      view = { section: "levels", mode };
    } else if (filesMatch) {
      view = { section: "files", mode };
    } else if (settingsMatch) {
      view = { section: "settings", mode };
    }

    if (view) {
      api.post(`/tutorials/${tutorialId}/view`, { view }, { skipSuccessToast: true });
    }
  }, [levelsMatch, levelsIndexMatch, filesMatch, settingsMatch, mode, tutorialId]);

  const loadRank = async () => {
    // Guests (no user) have no rank on tutorial leaderboards
    if (!user?._id) {
      setRank("N/A");
      return;
    }

    // Determine which leaderboard to query based on current mode
    const role = mode === "teacher" ? "teacher" : "student";

    try {
      const res = await api.get(`/users/club-leaderboard?tutorial=${tutorialId}&role=${role}`, { skipSuccessToast: true });
      const leaderboard = res.data.leaderboard;

      const userEntry = leaderboard.find((entry) => entry._id === user._id);
      if (userEntry) {
        setRank(userEntry.rank);
      } else {
        setRank("N/A");
      }
    } catch {
      // Keep rank as "?" on error
    }
  };

  return (
    <TooltipProvider>
      <SidebarProvider>
        <div className="flex h-full text-sidebar-foreground w-full">
          <TutorialSidebar
            availableModes={availableModes}
            mode={mode}
            modeSelectOptions={options}
            onValueChange={onValueChange}
            tutorialId={tutorialId}
            tutorial={tutorial}
            setTutorial={setTutorial}
            rank={rank}
            loadRank={loadRank}
          />
          <div className="px-10 py-10 flex-1 flex flex-col gap-2 w-full h-[calc(100vh-var(--spacing)*20)] text-foreground overflow-y-auto">
            <p className="text-5xl font-bold">{tutorial.name}</p>
            <Outlet context={{ mode, availableModes, tutorial, setTutorial }} />
          </div>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
};
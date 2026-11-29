import { useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { TabsSelect } from "@/components/utils/TabsSelect";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Spinner } from "@/components/ui/spinner";
import { GiGraduateCap } from "react-icons/gi";
import { FaTrophy } from "react-icons/fa";
import api from "@/utils/api";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { PiStudentBold } from "react-icons/pi";
import { GiTeacher } from "react-icons/gi";

const Leaderboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Determine initial tab from URL
  const getTabFromPath = () => {
    return location.pathname === "/leaderboard/tutorials" ? "tutorials" : "overall";
  };

  const [tab, setTab] = useState(getTabFromPath);
  const [tutorials, setTutorials] = useState([]);
  // Store selected tutorial in state only - not synced from searchParams
  const [selectedTutorialId, setSelectedTutorialId] = useState(searchParams.get("tutorial") || "");
  // Store mode in state - initialized from URL, defaults to "student"
  const [mode, setMode] = useState(searchParams.get("mode") || "student");

  // Leaderboard data state
  const [overallLeaderboard, setOverallLeaderboard] = useState([]);
  const [tutorialLeaderboard, setTutorialLeaderboard] = useState([]);
  const [loadingOverall, setLoadingOverall] = useState(false);
  const [loadingTutorial, setLoadingTutorial] = useState(false);

  // Sync tab with URL changes (e.g., browser back/forward)
  useEffect(() => {
    setTab(getTabFromPath());
  }, [location.pathname]);

  const handleTabChange = (newTab) => {
    setTab(newTab);
    if (newTab === "tutorials") {
      // Use stored selectedTutorialId to preserve selection across tab switches
      const newPath = selectedTutorialId ? `/leaderboard/tutorials?tutorial=${selectedTutorialId}` : "/leaderboard/tutorials";
      navigate(newPath, { replace: true });
    } else {
      navigate("/leaderboard", { replace: true });
    }
  };

  // Fetch tutorials only when on tutorials tab
  useEffect(() => {
    if (tab !== "tutorials") return;

    const fetchTutorials = async () => {
      try {
        const response = await api.get("/tutorials", { skipSuccessToast: true });
        // Reverse to show latest first (API returns oldest first)
        setTutorials((response.data.tutorials || []).slice().reverse());
      } catch (err) {
        console.error("Failed to fetch tutorials:", err);
      }
    };

    fetchTutorials();
  }, [tab]);

  const handleTutorialChange = (tutorialId) => {
    setSelectedTutorialId(tutorialId);
    const newParams = new URLSearchParams(searchParams);
    if (tutorialId) {
      newParams.set("tutorial", tutorialId);
    } else {
      newParams.delete("tutorial");
    }
    setSearchParams(newParams, { replace: true });
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    const newParams = new URLSearchParams(searchParams);
    newParams.set("mode", newMode);
    setSearchParams(newParams, { replace: true });
  };

  // Fetch overall leaderboard when mode or tab changes to overall
  useEffect(() => {
    if (tab !== "overall") return;

    const fetchOverall = async () => {
      setLoadingOverall(true);
      try {
        const params = new URLSearchParams();
        params.set("role", mode);
        const response = await api.get(`/users/club-leaderboard?${params.toString()}`, { skipSuccessToast: true });
        console.log("[Overall Leaderboard]", response.data.leaderboard);
        setOverallLeaderboard(response.data.leaderboard || []);
      } catch (err) {
        console.error("Failed to fetch overall leaderboard:", err);
        setOverallLeaderboard([]);
      } finally {
        setLoadingOverall(false);
      }
    };

    fetchOverall();
  }, [tab, mode]);

  // Fetch tutorial leaderboard when tutorial or mode changes
  useEffect(() => {
    if (tab !== "tutorials" || !selectedTutorialId) {
      setTutorialLeaderboard([]);
      return;
    }

    const fetchTutorial = async () => {
      setLoadingTutorial(true);
      try {
        const params = new URLSearchParams();
        params.set("role", mode);
        params.set("tutorial", selectedTutorialId);
        const response = await api.get(`/users/club-leaderboard?${params.toString()}`, { skipSuccessToast: true });
        console.log("[Tutorial Leaderboard]", response.data.leaderboard);
        setTutorialLeaderboard(response.data.leaderboard || []);
      } catch (err) {
        console.error("Failed to fetch tutorial leaderboard:", err);
        setTutorialLeaderboard([]);
      } finally {
        setLoadingTutorial(false);
      }
    };

    fetchTutorial();
  }, [tab, selectedTutorialId, mode]);

  const modeOptions = [
    { value: "student", label: "Student", icon: <PiStudentBold /> },
    { value: "teacher", label: "Teacher", icon: <GiTeacher /> },
  ];

  const renderLeaderboardTable = (leaderboard, showProgress = true) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="bg-foreground border-t-2 border-l-2 text-background font-bold">Rank</TableHead>
          <TableHead className="bg-foreground border-t-2 text-background font-bold">Name</TableHead>
          {showProgress && <TableHead className="bg-foreground border-t-2 text-background font-bold">Progress</TableHead>}
          <TableHead className="bg-foreground border-t-2 border-r-2 text-background font-bold">Points</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leaderboard.map((entry) => (
          <TableRow key={entry._id}>
            <TableCell className="border-b-2 border-l-2 border-foreground font-bold">{entry.rank}</TableCell>
            <TableCell className="border-b-2 border-foreground">{entry.fullName}</TableCell>
            {showProgress && (
              <TableCell className="border-b-2 border-foreground font-bold">
                {entry.totalPoints && entry.totalPoints > 0
                  ? `${Math.round((entry.earnedPoints / entry.totalPoints) * 100)}%`
                  : "0%"}
              </TableCell>
            )}
            <TableCell className="border-b-2 border-r-2 border-foreground font-bold">{entry.earnedPoints}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6 py-17 px-15">
        <p className="text-2xl font-bold">Leaderboards</p>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-10">
            <div>
              <TabsSelect
                value={tab}
                onValueChange={handleTabChange}
                options={[
                  { value: "overall", label: "Overall", icon: <FaTrophy /> },
                  { value: "tutorials", label: "Tutorials", icon: <GiGraduateCap /> },
                ]}
              />
            </div>
            <TabsSelect
              value={mode}
              onValueChange={handleModeChange}
              options={modeOptions}
              collapsed
            />
          </div>

          {tab === "overall" && (
            <>
              <div className="font-semibold italic">Overall leaderboard</div>
              {loadingOverall ? (
                <div className="flex justify-center py-10"><Spinner /></div>
              ) : (
                renderLeaderboardTable(overallLeaderboard, false)
              )}
            </>
          )}

          {tab === "tutorials" && (
            <>
              <div className="w-fit">
                <Select value={selectedTutorialId} onValueChange={handleTutorialChange}>
                  <SelectTrigger className="w-75">
                    <SelectValue placeholder="Pick a tutorial" />
                  </SelectTrigger>
                  <SelectContent>
                    {tutorials.map((tutorial) => (
                      <SelectItem key={tutorial._id} value={tutorial._id}>
                        {tutorial.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedTutorialId ? (
                <div className="font-semibold italic">{tutorials.find(t => t._id === selectedTutorialId)?.name}</div>
              ) : (
                <div className="font-semibold italic">You haven't picked a tutorial</div>
              )}
              {selectedTutorialId && (
                loadingTutorial ? (
                  <div className="flex justify-center py-10"><Spinner /></div>
                ) : (
                  renderLeaderboardTable(tutorialLeaderboard)
                )
              )}
            </>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};

export default Leaderboard;
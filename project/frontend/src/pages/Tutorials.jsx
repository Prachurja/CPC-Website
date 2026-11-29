import { useState } from "react";
import { Link } from "react-router-dom";
import api from "@/utils/api";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/useAuth";
import CreateTutorialButton from "@/components/tutorials/CreateTutorialButton";
import ClubLeaderboard from "@/components/tutorials/ClubLeaderboard";
import TutorialGrid from "@/components/tutorials/TutorialGrid";
import TutorialTypeChecker from "@/components/tutorials/TutorialTypeChecker";
import Loadable from "@/components/utils/Loadable";
import { Button } from "@/components/ui/button";
import { TfiArrowTopRight } from "react-icons/tfi";
import { ScrollArea } from "@/components/ui/scroll-area";

const Tutorials = () => {
  const {user} = useAuth()

  const [tutorialTypes, setTutorialTypes] = useState([])
  const [checkedTutorialTypes, setCheckedTutorialTypes] = useState([])

  const loadTutorialTypes = async () => {
    const response = (await api.get("/tags?type=TutorialType", { skipSuccessToast: true })).data
    setTutorialTypes(response.tags)
    setCheckedTutorialTypes(response.tags.map((tutorialType) => tutorialType._id))
  }

  return (
    <div className="flex px-15 gap-15">
      <div className="flex flex-col gap-6 py-17 sticky top-20 h-fit">
        <h3 className="uppercase font-semibold text-2xl">Club Leaderboard</h3>
        <ClubLeaderboard refreshRate={2} />
        <Button asChild>
          <Link to={`/leaderboard?mode=${user?.role === "moderator" || user?.role === "admin" ? "teacher" : "student"}`}>
            Go to club leaderboard <TfiArrowTopRight />
          </Link>
        </Button>
        <Separator />
        <h2 className="uppercase font-semibold">Sort</h2>
        <Loadable loadData={loadTutorialTypes}>
          <TutorialTypeChecker
            tutorialTypes={tutorialTypes}
            checkedTutorialTypes={checkedTutorialTypes}
            setCheckedTutorialTypes={setCheckedTutorialTypes}
          />
        </Loadable>
      </div>
      
      <div className="py-15 flex-1 gap-5 flex flex-col">
        <div>{user?.role === "moderator" || user?.role === "admin" && <CreateTutorialButton />}</div>
        <h1 className="font-bold text-5xl">Tutorials</h1>
        
        <TutorialGrid checkedTutorialTypes={checkedTutorialTypes} />
      </div>
    </div>
  )
}

export default Tutorials
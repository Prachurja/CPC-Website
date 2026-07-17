import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/useAuth";
import CreateTutorialButton from "@/components/tutorials/CreateTutorialButton";
import ClubLeaderboard from "@/components/tutorials/ClubLeaderboard";
import { Button } from "@/components/ui/button";
import { TfiArrowTopRight } from "react-icons/tfi";

const Tutorials = () => {
  const {user} = useAuth()

  return (
    <div className="flex px-15 gap-15">
      <div className="flex flex-col gap-6 py-17">
        <h3 className="uppercase font-semibold text-2xl">Club Leaderboard</h3>
        <ClubLeaderboard />
        <Button>Go to club leaderboard <TfiArrowTopRight /></Button>
        <Separator />
        <h2 className="uppercase font-semibold">Sort</h2>
      </div>
      <div className="py-15 flex-1">
        {user?.role === "moderator" || user?.role === "admin" && <CreateTutorialButton />}
        <h1 className="font-bold text-5xl">Tutorials</h1>
      </div>
    </div>
  )
}

export default Tutorials
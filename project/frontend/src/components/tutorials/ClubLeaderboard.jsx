import { Spinner } from "@/components/ui/spinner";
import api from "@/utils/api";
import { useState, useEffect } from "react";
import callWithLoading from "@/utils/callWithLoading";
import { Marquee } from "@/components/ui/marquee";

const ClubLeaderboard = () => {
  const [leaderboardLoading, setLeaderboardLoading] = useState(true)
  const [topUsers, setTopUsers] = useState({})

  useEffect(() => {
    async function fetchLeaderboard() {
      await callWithLoading(async () => {
        const clubLeaderboard = (await api.get("/users/club-leaderboard?maxRank=3", { skipSuccessToast: true })).data.leaderboard

        const topThree = {}

        const first = []
        const second = []
        const third = []

        clubLeaderboard.forEach((element) => {
          if (element.rank === 1) {
            first.push(element)
          }

          else if (element.rank === 2) {
            second.push(element)
          }

          else {
            third.push(element)
          }
        })

        if (first.length > 0) {
          topThree.first = first
        }

        if (second.length > 0) {
          topThree.second = second
        }

        if (third.length > 0) {
          topThree.third = third
        }

        setTopUsers(topThree)
      }, setLeaderboardLoading)
    }

    fetchLeaderboard()
  }, [])

  return (
    <>
      {leaderboardLoading ? <Spinner /> : <Marquee vertical className="h-30" style={{ "--duration": `${Math.ceil(Object.values(topUsers).flat().length * 0.5)}s` }} >{
        <div className="flex justify-center">
          <div className="flex flex-col font-semibold text-sm">
            <div className="flex flex-col gap-3">
              {topUsers.first && <div className="flex flex-col gap-1">
                <p>🥇 First</p>
                <ul className="font-medium">{topUsers.first.map(({_id, fullName}) => <li key={_id}>{fullName}</li>)}</ul>
              </div>}
              {topUsers.second && <div className="flex flex-col gap-1">
                <p>🥈 Second</p>
                <ul className="font-medium">{topUsers.second.map(({_id, fullName}) => <li key={_id}>{fullName}</li>)}</ul>
              </div>}
              {topUsers.third && <div className="flex flex-col gap-1">
                <p>🥉 Third</p>
                <ul className="font-medium">{topUsers.third.map(({_id, fullName}) => <li key={_id}>{fullName}</li>)}</ul>
              </div>}
            </div>
          </div>
        </div>
      }</Marquee>}
    </>
  )
}

export default ClubLeaderboard

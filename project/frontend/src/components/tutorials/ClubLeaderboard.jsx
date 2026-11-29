import { Spinner } from "@/components/ui/spinner";
import api from "@/utils/api";
import { useState, useEffect, useMemo, memo } from "react";
import callWithLoading from "@/utils/callWithLoading";

const ClubLeaderboard = ({ refreshRate }) => {
  const [leaderboardLoading, setLeaderboardLoading] = useState(true)
  const [topUsers, setTopUsers] = useState({})
  const [tick, setTick] = useState(0)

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

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), refreshRate*1000)
    return () => clearInterval(interval)
  }, [])

  const pickedUsers = useMemo(
    () =>
      [topUsers.first, topUsers.second, topUsers.third]
        .filter(Boolean)
        .filter((group) => group.length > 0)
        .map((group) => group[Math.floor(Math.random() * group.length)]),
    [topUsers, tick]
  )

  return (
    <>
      {leaderboardLoading ? (
        <Spinner />
      ) : (
        <ol className="list-none pl-5 font-semibold text-sm">
          {pickedUsers.map(({ _id, fullName }, i) => (
            <li key={_id}>{`${i + 1}) ${fullName}`}</li>
          ))}
        </ol>
      )}
    </>
  )
}

export default memo(ClubLeaderboard)

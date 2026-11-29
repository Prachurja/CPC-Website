import { useState, useEffect } from "react"
import api from "@/utils/api"
import usePagination from "@/hooks/usePagination"
import PaginationControl from "@/components/verifyAccounts/PaginationControl"
import TutorialCard from "@/components/tutorials/TutorialCard"
import Loadable from "@/components/utils/Loadable"

const TutorialGrid = ({ checkedTutorialTypes }) => {
  const [tutorials, setTutorials] = useState([])
  const [displayedTutorials, setDisplayedTutorials] = useState([])

  const loadTutorials = async () => {
    const response = (await api.get("/tutorials", { skipSuccessToast: true })).data
    setTutorials(response.tutorials)
  }

  useEffect(() => {
    const checked = tutorials.filter((tutorial) => {
      const typeId = tutorial.tutorialType?._id ?? tutorial.tutorialType
      return checkedTutorialTypes.some((id) => id?.toString() === typeId?.toString())
    })
    setDisplayedTutorials([...checked].reverse())
  }, [checkedTutorialTypes, tutorials])

  const { page, setPage, pageCount, currentItems } = usePagination(displayedTutorials, 6)

  return (
    <Loadable loadData={loadTutorials}>
      <div className="grid grid-cols-2 gap-10 mt-5">
        {currentItems.map((tutorial) => (
          <TutorialCard key={tutorial._id} tutorial={tutorial} />
        ))}
      </div>
      <PaginationControl page={page} setPage={setPage} pageCount={pageCount} />
    </Loadable>
  )
}

export default TutorialGrid

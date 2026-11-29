import defaultTutorialBg from "@/assets/default-tutorial-bg.jpeg"
import SubmitButton from "../utils/SubmitButton"
import { useNavigate } from "react-router-dom"

const TutorialCard = ({ tutorial }) => {
  const {
    _id,
    name,
    description,
    thumbnail,
    tutorialType,
    authors,
    visibility,
    classDate,
    currentView
  } = tutorial

  const imageUrl = thumbnail?.url? thumbnail.url : defaultTutorialBg
  const mode = thumbnail?.url ? thumbnail.mode : "light"

  const cardStyle = {
    "--bg-url": `url(${imageUrl})`,
    "--tutorial-card-foreground": mode === "dark" ? "#FFFFFF" : "#000000",
    "--tutorial-card-background": mode === "dark" ? "#FFFFFF" : "#000000",
  }

  const navigate = useNavigate();

  return (
    <div
      className="flex flex-col justify-between bg-(image:--bg-url) bg-cover bg-center bg-no-repeat rounded-4xl h-70 shadow-2xl transition-transform hover:scale-101"
      style={cardStyle}
    >
      <div className="flex justify-between px-7 items-center relative z-0 h-20">
        <div className="bg-(--tutorial-card-background)/10 absolute inset-0 -z-1 backdrop-blur-xs rounded-t-4xl"></div>
        <p className="text-(--tutorial-card-foreground) uppercase font-semibold text-xl w-59">{name}</p>
        <div className="flex flex-col justify-center">
          <div className="rounded-full bg-(--tag-bg) text-white uppercase text-xs font-semibold py-1 px-4" style={{"--tag-bg": tutorialType.color}}>{tutorialType.displayName}</div>
        </div>
      </div>
      <div className="flex justify-between px-7 items-center relative z-0 h-20">
        <div className="bg-(--tutorial-card-background)/10 absolute inset-0 -z-1 backdrop-blur-xs rounded-b-4xl"></div>
        <p className="text-(--tutorial-card-foreground) text-xs w-40">{description}</p>
        <div className="flex flex-col justify-center">
          <SubmitButton
            className="rounded-full w-40 font-semibold"
            navigate={() =>
              navigate(
                `/tutorials/${_id}/${currentView.mode}/${currentView.section}${currentView.levelId ? `/${currentView.levelId}` : ""}`
              )
            }
          >Open Tutorial</SubmitButton>
        </div>
      </div>
    </div>
  )
}

export default TutorialCard

import { useEffect, useState, useRef } from "react";
import { useOutletContext, useParams, useMatch, Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { Input } from "../ui/input";
import { TfiArrowTopRight } from "react-icons/tfi";
import api from "@/utils/api";
import Loadable from "@/components/utils/Loadable";
import { TabsSelect } from "@/components/utils/TabsSelect";
import FileUploadWithError from "../utils/FileUploadWithError";
import SubmitButton from "../utils/SubmitButton";
import { FaPlus, FaCheck } from "react-icons/fa";
import SubmissionRequirementCard from "./levels/SubmissionRequirementCard";

const Levels = () => {
  const { tutorial, mode, setTutorial } = useOutletContext();
  const { tutorialId } = useParams();
  const levelIdMatch = useMatch("/tutorials/:tutorialId/:mode/levels/:levelId");

  const [currentLevel, setCurrentLevel] = useState(null);
  const [currentLevelLabel, setCurrentLevelLabel] = useState(null)
  const [nextLevelId, setNextLevelId] = useState(null);
  const [percentageProjected, setPercentageProjected] = useState(null);
  const [percentageCompleted, setPercentageCompleted] = useState(null);
  const [contentEnabledFiletypes, setContentEnabledFiletypes] = useState([]);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [levelName, setLevelName] = useState("");
  const [levelNameSaving, setLevelNameSaving] = useState(false);
  const levelNameTimeoutRef = useRef();

  const saveWaitingTime = 500;

  const handleLevelNameChange = (value) => {
    setLevelNameSaving(true);
    setLevelName(value);
    clearTimeout(levelNameTimeoutRef.current);
    levelNameTimeoutRef.current = setTimeout(async () => {
      if (!currentLevel) return;
      const response = await api.put(`/levels/${currentLevel._id}`, { name: value }, { skipSuccessToast: true });
      setCurrentLevel(response.data.level);
      setLevelNameSaving(false);
    }, saveWaitingTime);
  };

  const loadFiletypes = async () => {
    const response = (await api.get("/tags?type=FileType", { skipSuccessToast: true })).data;
    const filetypes = response.tags.filter(ft => ft.contentAllowed === true);
    setContentEnabledFiletypes(filetypes);
  };

  const CircleIcon = ({ color }) => (
    <div
      className="w-5 h-5 rounded-full mr-2"
      style={{ backgroundColor: color }}
    />
  );

  // Helper to get content item for currentFileType - returns null if not found
  const getCurrentContent = (level) => {
    if (!level?.content?.length || !level.currentFileType) return null;
    return level.content.find(c => c.fileType === level.currentFileType._id) || null;
  };

  // Helper to get display name for fileType
  const getFileTypeDisplayName = (fileType) => {
    if (!fileType) return "file";
    if (fileType.systemName === "youtubeUrl") return fileType.displayName || "YouTube URL";
    return fileType.systemName || "file";
  };

  const handleNameChange = async (submissionRequirementId, updatedSubmissionRequirement) => {
    const response = await api.put(`/submission-requirements/${submissionRequirementId}`, updatedSubmissionRequirement, { skipSuccessToast: true });
    setCurrentLevel(response.data.level);
    if (response.data.tutorial) setTutorial(response.data.tutorial);
  };

  const handleDescriptionChange = async (submissionRequirementId, updatedSubmissionRequirement) => {
    const response = await api.put(`/submission-requirements/${submissionRequirementId}`, updatedSubmissionRequirement, { skipSuccessToast: true });
    setCurrentLevel(response.data.level);
    if (response.data.tutorial) setTutorial(response.data.tutorial);
  };

  const handleFileTypeChange = async (submissionRequirementId, newFileTypeId) => {
    if (!currentLevel) return;
    const sr = currentLevel.submissionRequirements.find(r => r._id === submissionRequirementId);
    if (!sr) return;

    const updatedSr = { ...sr, fileType: newFileTypeId };
    const response = await api.put(`/submission-requirements/${submissionRequirementId}`, updatedSr, { skipSuccessToast: true });
    setCurrentLevel(response.data.level);
    if (response.data.tutorial) setTutorial(response.data.tutorial);
  };

  const handleSubmissionUpload = async (submissionRequirementId, file) => {
    if (!currentLevel) return;

    // No file = withdrawal — delete the existing submission
    if (!file) {
      const response = await api.delete(`/level-submissions/${submissionRequirementId}`);
      if (response.data.level) setCurrentLevel(response.data.level);
      return response.data;
    }

    const formData = new FormData();
    formData.append("submission", file);

    const response = await api.post(`/level-submissions?submissionRequirement=${submissionRequirementId}`, formData);

    // Update level and tutorial from response
    if (response.data.level) setCurrentLevel(response.data.level);
    if (response.data.tutorial) setTutorial(response.data.tutorial);

    return response.data;
  };

  const handleSubmit = async () => {
    if (!currentLevel) return;

    let response;
    const isYoutube = fileTypeObj?.systemName === "youtubeUrl";

    if (isYoutube) {
        // Create updated level object with new YouTube URL content
        const existingContent = currentLevel.content || [];
        const existingIndex = existingContent.findIndex(
          (c) => c.fileType && c.fileType.toString() === currentFileType
        );

        const newContentItem = {
          url: youtubeUrl,
          fileType: currentFileType,
        };

        let updatedContent;
        if (existingIndex !== -1) {
          updatedContent = [...existingContent];
          updatedContent[existingIndex] = newContentItem;
        } else {
          updatedContent = [...existingContent, newContentItem];
        }

        // Send the full updated level object
        response = await api.put(`/levels/${currentLevel._id}`, {
          ...currentLevel,
          content: updatedContent,
        }, { skipSuccessToast: true });
      } else {
        // For image/video, the file upload is handled by FileUploadWithError's handleChange
        // This submit button shouldn't be needed for file uploads since they auto-submit
        return;
      }

      setCurrentLevel(response.data.level);
      if (isYoutube) setYoutubeUrl("");
  };

  useEffect(() => {
    if (!levelIdMatch) {
      setCurrentLevel(null);
      setLevelName("");
      setNextLevelId(null);
      setPercentageCompleted(null);
      return;
    }

    const fetchLevel = async () => {
      try {
        const response = await api.get(`/levels/${levelIdMatch.params.levelId}`, { skipSuccessToast: true });
        const level = response.data.level;
        setCurrentLevel(level);
        setLevelName(level?.name || "");

        // Check if level is part of tutorial.levels array
        if (tutorial?.levels?.length) {
          const levels = tutorial.levels;
          const currentIdx = levels.findIndex(l => l._id === levelIdMatch.params.levelId);

          if (currentIdx !== -1) {
            setCurrentLevelLabel(`Level ${currentIdx + 1}`);

            if (currentIdx + 1 < levels.length) {
              setNextLevelId(levels[currentIdx + 1]._id);
            } else {
              setNextLevelId(null);
            }
          } else {
            // Level not in tutorial.levels array
            setCurrentLevel(null);
            setLevelName("");
            setCurrentLevelLabel(null);
            setNextLevelId(null);
            setPercentageCompleted(null);
            setPercentageProjected(null);
          }
        } else {
          // No tutorial.levels array
          setCurrentLevel(null);
          setLevelName("");
          setCurrentLevelLabel(null);
          setNextLevelId(null);
          setPercentageCompleted(null);
          setPercentageProjected(null);
        }
      } catch (err) {
        setCurrentLevel(null);
        setLevelName("");
        setCurrentLevelLabel(null);
        setNextLevelId(null);
        setPercentageCompleted(null);
        setPercentageProjected(null);
      }
    };

    fetchLevel();
  }, [levelIdMatch]);

  const currentContent = getCurrentContent(currentLevel);
  // currentFileType is now populated from backend, so we can use it directly
  const fileTypeObj = currentLevel?.currentFileType || null;
  const currentFileType = fileTypeObj?._id || null;
  const hasContent = currentContent?.url;

  const fileTypeDisplayName = getFileTypeDisplayName(fileTypeObj);

  // Determine if file upload should be shown (image or video)
  const showFileUpload = fileTypeObj && (fileTypeObj.systemName === "image" || fileTypeObj.systemName === "video");
  const isYoutube = fileTypeObj?.systemName === "youtubeUrl";
  const isImage = fileTypeObj?.systemName === "image";
  const isVideo = fileTypeObj?.systemName === "video";

  // Convert YouTube URL to embed URL
  const getYoutubeEmbedUrl = (url) => {
    if (!url) return "";
    // If already embed URL, return as-is
    if (url.includes("/embed/")) return url;
    // Convert watch URL to embed
    const match = url.match(/[?&]v=([^&]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  };

  const youtubeEmbedUrl = getYoutubeEmbedUrl(currentContent?.url);

  // Track currentLevel changes and update percentage states
  useEffect(() => {
    if (!currentLevel) {
      setPercentageCompleted(null);
      setPercentageProjected(null);
      return;
    }

    // percentageCompleted = earnedPoints / maxPoints
    if (currentLevel.maxPoints && currentLevel.maxPoints > 0) {
      const earned = currentLevel.earnedPoints || 0;
      setPercentageCompleted(Math.round((earned / currentLevel.maxPoints) * 100));
    } else {
      setPercentageCompleted(0);
    }

    // percentageProjected from backend (tutorial cumulative %)
    if (currentLevel.percentageCompleted !== undefined) {
      setPercentageProjected(currentLevel.percentageCompleted);
    } else {
      setPercentageProjected(0);
    }
  }, [currentLevel]);

  return (
    currentLevel ? (
      <>
        <div className="w-full flex gap-10 items-center">
          <div className="h-5 rounded-full border-2 border-foreground w-full relative">
            {/* percentageProjected (tutorial cumulative %) - bg-primary/50 */}
            <div className="absolute left-0 top-0 h-full rounded-full bg-foreground/20" style={{ width: `${percentageProjected}%` }}></div>
            {/* percentageCompleted (earnedPoints / maxPoints) - bg-foreground */}
            <div className="absolute left-0 top-0 h-full rounded-full bg-foreground" style={{ width: `${percentageCompleted}%` }}></div>
          </div>

          {nextLevelId && (
            <Button asChild>
              <Link to={`/tutorials/${tutorialId}/${mode}/levels/${nextLevelId}`}>
                Next Level <TfiArrowTopRight />
              </Link>
            </Button>
          )}
        </div>
        <div className="rounded-4xl bg-primary text-primary-foreground font-semibold px-5 py-2 w-fit flex gap-20 items-center">
          {mode === "teacher" ? (
            <div className="flex items-center gap-5">
              <Input
                className="font-normal"
                value={levelName}
                onChange={(e) => handleLevelNameChange(e.target.value)}
                placeholder="Enter level name"
              />
              {levelNameSaving ? <Spinner /> : <FaCheck className="text-green-500" />}
            </div>
          ) : (
            levelName && <span>{levelName}</span>
          )}
          <span className="italic">{currentLevelLabel}</span>
        </div>
        <div className="flex gap-10 w-full">
          <div className="flex-1 w-full flex flex-col gap-4">
            <div className="w-full aspect-video flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 w-full">
                {hasContent && isImage && (
                  <img src={currentContent.url} alt="" className="w-full aspect-video object-cover" />
                )}
                {hasContent && isVideo && (
                  <video src={currentContent.url} controls className="w-full aspect-video object-cover" />
                )}
                {hasContent && isYoutube && (
                  <iframe
                    className="w-full h-full aspect-video"
                    src={youtubeEmbedUrl}
                    title="YouTube video player"
                    frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allowfullscreen
                  />
                )}
                {!hasContent && (
                  <>
                    {mode === "teacher" ? (
                      <p>{currentFileType ? `No ${fileTypeDisplayName} uploaded yet` : "Select a file-type below"}</p>
                    ) : currentFileType ? (
                      <p>No content uploaded yet</p>
                    ) : (
                      <p>Select a file-type below</p>
                    )}
                    {mode === "teacher" && !hasContent && (showFileUpload || isYoutube) && (
                      <div className="flex gap-5 items-center w-full max-w-md">
                        {isYoutube && (
                          <>
                            <input
                              type="text"
                              placeholder="Enter YouTube URL"
                              value={youtubeUrl}
                              onChange={(e) => setYoutubeUrl(e.target.value)}
                              className="flex-1 px-3 py-2 border border-(--input-border) rounded-lg bg-background text-foreground"
                            />
                            <SubmitButton onClick={handleSubmit}>Submit</SubmitButton>
                          </>
                        )}
                        {showFileUpload && (
                          <FileUploadWithError
                            fieldName="content"
                            fieldNameLabel={fileTypeDisplayName}
                            errorsObject={{}}
                            dataObject={{}}
                            setDataObject={() => {}}
                            handleChange={async (fieldName, file) => {
                              if (!file) return;

                              const formData = new FormData();
                              formData.append("content", file);
                              // fileType sent as query param, not in body

                              const response = await api.post(`/levels/${currentLevel._id}/content?fileType=${currentFileType}`, formData, {
                                skipSuccessToast: true
                              });
                              setCurrentLevel(response.data.level);
                            }}
                            fileTypes={fileTypeObj.systemName === "image" ? "image/*" : "video/*"}
                          />
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            {mode === "teacher" && <Loadable loadData={loadFiletypes}>
              <TabsSelect
                value={currentFileType || ""}
                onValueChange={async (fileTypeId) => {
                  const response = await api.put(`/levels/${currentLevel._id}`, {
                    currentFileType: fileTypeId || null
                  }, { skipSuccessToast: true });
                  setCurrentLevel(response.data.level);
                  setYoutubeUrl("");
                }}
                options={contentEnabledFiletypes.map(ft => ({
                  label: ft.displayName,
                  value: ft._id,
                  icon: <CircleIcon color={ft.color} />
                }))}
              />
            </Loadable>}
            {mode === "teacher" ? (
              <p className="italic">Students will see only the selected file-type's content</p>
            ) : fileTypeObj && hasContent ? (
              <p className="italic">{fileTypeObj.systemName === "image" ? "See" : "Watch"} the tutorial above</p>
            ) : null}
          </div>
          <div className="flex-1 flex flex-col gap-5 w-full">
            {mode === "teacher" && (
              <SubmitButton
                onClick={async () => {
                  if (!currentLevel) return;
                  const response = await api.post(`/submission-requirements/${currentLevel._id}`, {}, { skipSuccessToast: true });
                  setCurrentLevel(response.data.level);
                  if (response.data.tutorial) setTutorial(response.data.tutorial);
                }}
              >
                <FaPlus />
              </SubmitButton>
            )}
            {currentLevel?.submissionRequirements?.length > 0 && currentLevel.submissionRequirements.map((sr, index) => (
              <SubmissionRequirementCard
                key={sr._id}
                submissionRequirement={sr}
                label={`Requirement ${index + 1}`}
                updateName={(name) => handleNameChange(sr._id, { ...sr, name })}
                updateDescription={(description) => handleDescriptionChange(sr._id, { ...sr, description })}
                tags={tutorial.fileTypes}
                onFileTypeChange={(newFileTypeId) => handleFileTypeChange(sr._id, newFileTypeId)}
                mode={mode}
                onSubmissionUpload={(_, file) => handleSubmissionUpload(sr._id, file)}
              />
            ))}
          </div>
        </div>
      </>
    ) : (
      <Spinner />
    )
  );
};

export default Levels;
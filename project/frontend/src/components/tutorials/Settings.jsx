import { useState, useRef } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import api from "@/utils/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { FaCheck } from "react-icons/fa";
import FileUploadWithError from "@/components/utils/FileUploadWithError";

const saveWaitingTime = 500;

const Settings = () => {
  const { tutorial, setTutorial } = useOutletContext();
  const { tutorialId } = useParams();

  const [name, setName] = useState(tutorial?.name ?? "");
  const [description, setDescription] = useState(tutorial?.description ?? "");
  const [isPublic, setIsPublic] = useState(tutorial?.visibility === "public");

  const [nameSaving, setNameSaving] = useState(false);
  const [descriptionSaving, setDescriptionSaving] = useState(false);
  const [visibilitySaving, setVisibilitySaving] = useState(false);

  const nameTimeoutRef = useRef();
  const descriptionTimeoutRef = useRef();
  const visibilityTimeoutRef = useRef();

  const handleNameChange = (value) => {
    setName(value);
    setNameSaving(true);
    clearTimeout(nameTimeoutRef.current);
    nameTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await api.put(`/tutorials/${tutorialId}`, { name: value }, { skipSuccessToast: true });
        setTutorial(res.data.tutorial);
      } finally {
        setNameSaving(false);
      }
    }, saveWaitingTime);
  };

  const handleDescriptionChange = (value) => {
    setDescription(value);
    setDescriptionSaving(true);
    clearTimeout(descriptionTimeoutRef.current);
    descriptionTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await api.put(`/tutorials/${tutorialId}`, { description: value }, { skipSuccessToast: true });
        setTutorial(res.data.tutorial);
      } finally {
        setDescriptionSaving(false);
      }
    }, saveWaitingTime);
  };

  const handleVisibilityChange = (checked) => {
    setIsPublic(checked);
    setVisibilitySaving(true);
    clearTimeout(visibilityTimeoutRef.current);
    visibilityTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await api.put(`/tutorials/${tutorialId}`, { visibility: checked ? "public" : "hidden" }, { skipSuccessToast: true });
        setTutorial(res.data.tutorial);
      } finally {
        setVisibilitySaving(false);
      }
    }, saveWaitingTime);
  };

  // Standalone thumbnail replacement — mirrors the level-submission upload flow
  const handleThumbnailUpload = async (fieldName, file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("thumbnail", file);

    const res = await api.put(`/tutorials/${tutorialId}`, formData, { skipSuccessToast: true });
    setTutorial(res.data.tutorial);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl">
      <div className="flex items-center gap-5">
        <Input
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Name"
        />
        {nameSaving ? <Spinner /> : <FaCheck className="text-green-500" />}
      </div>

      <div className="flex items-center gap-5">
        <Textarea
          value={description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          placeholder="Description"
        />
        {descriptionSaving ? <Spinner /> : <FaCheck className="text-green-500" />}
      </div>

      <div className="flex items-center gap-3">
        <Switch
          checked={isPublic}
          onCheckedChange={handleVisibilityChange}
          disabled={visibilitySaving}
        />
        <p>Public</p>
        {visibilitySaving && <Spinner />}
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-semibold italic">Thumbnail</p>
        <FileUploadWithError
          fieldName="thumbnail"
          fieldNameLabel="Thumbnail"
          errorsObject={{}}
          existingFileName={tutorial?.thumbnail?.fileName}
          handleChange={handleThumbnailUpload}
          fileTypes="images/*"
        />
      </div>
    </div>
  );
};

export default Settings;

import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { FaCheck } from "react-icons/fa";
import { TagSelect } from "@/components/utils/TagSelect";
import FileUploadWithError from "@/components/utils/FileUploadWithError";

const SubmissionRequirementCard = ({
  submissionRequirement,
  updateName,
  updateDescription,
  label,
  tags,
  onFileTypeChange,
  mode,
  onSubmissionUpload
}) => {
  const [name, setName] = useState(submissionRequirement?.name);
  const [description, setDescription] = useState(submissionRequirement?.description);
  const [nameSaving, setNameSaving] = useState(false);
  const [descriptionSaving, setDescriptionSaving] = useState(false);
  const [fileTypeSaving, setFileTypeSaving] = useState(false);
  const nameTimeoutRef = useRef();
  const descriptionTimeoutRef = useRef();

  const saveWaitingTime = 500

  const handleNameChange = (value) => {
    setNameSaving(true);
    setName(value);
    clearTimeout(nameTimeoutRef.current);
    nameTimeoutRef.current = setTimeout(async () => {
      await updateName(value);
      setNameSaving(false);
    }, saveWaitingTime);
  };

  const handleDescriptionChange = (value) => {
    setDescriptionSaving(true);
    setDescription(value);
    clearTimeout(descriptionTimeoutRef.current);
    descriptionTimeoutRef.current = setTimeout(async () => {
      await updateDescription(value);
      setDescriptionSaving(false);
    }, saveWaitingTime);
  };

  const handleFileTypeChange = async (newFileTypeId) => {
    setFileTypeSaving(true);
    try {
      await onFileTypeChange(newFileTypeId);
    } finally {
      setFileTypeSaving(false);
    }
  };

  const fileType = tags?.find(t => t._id === (submissionRequirement?.fileType?._id || submissionRequirement?.fileType));
  const fileTypeDisplayName = fileType?.displayName || "File";

  const levelStatus = submissionRequirement?.submission?.levelStatus;

  if (mode === "student") {
    return (
      <div className="flex flex-col gap-4 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-10">
            {name && <p className="font-semibold italic">{name}</p>}
            {label && <p className="font-semibold italic">{label}</p>}
          </div>
          {levelStatus && (
            <p
              className="text-white rounded-4xl text-sm font-bold py-1 px-2"
              style={{ backgroundColor: levelStatus.color || "#ffae00" }}
            >
              {levelStatus.displayName}
            </p>
          )}
        </div>
        <div className="rounded-lg border-2 border-foreground p-5 w-full flex flex-col gap-5">
          <div className="gap-5 flex items-center">
            <p className="flex-1 font-semibold">
              {description || "No description"}
            </p>
          </div>
          <div className="gap-5 flex items-center justify-center">
            <div>
              <FileUploadWithError
                fieldName="submission"
                fieldNameLabel={fileTypeDisplayName}
                existingFileName={submissionRequirement?.submission?.attachment?.fileName}
                errorsObject={{}}
                handleChange={onSubmissionUpload}
                disabled={mode === "guest"}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center gap-10">
        <div className="flex gap-20 items-center">
          <div className="gap-5 flex items-center">
            <Input
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Name"
              className="w-48"
            />
            {nameSaving ? <Spinner /> : <FaCheck className="text-green-500" />}
          </div>
          {label && <p className="font-semibold italic">{label}</p>}
        </div>
      </div>

      <div className="rounded-lg border-2 border-foreground p-5 w-full flex flex-col gap-5">
        <div className="gap-5 flex items-center">
          <Textarea
            value={description}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            placeholder="Description"
            className="flex-1"
          />
          {descriptionSaving ? <Spinner /> : <FaCheck className="text-green-500" />}
        </div>
        {tags && tags.length > 0 && (
          <div className="gap-5 flex items-center">
            <TagSelect
              value={submissionRequirement?.fileType?._id || submissionRequirement?.fileType}
              onChange={handleFileTypeChange}
              tags={tags}
              placeholder="Select file type"
              multi={false}
              creatable={false}
            />
            {fileTypeSaving ? <Spinner /> : <FaCheck className="text-green-500" />}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubmissionRequirementCard;
import { useState, useRef } from "react";

import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import api from "@/utils/api";
import SubmitButton from "@/components/utils/SubmitButton";
import Loadable from "@/components/utils/Loadable";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { FieldGroup } from "@/components/ui/field";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

import { TagSelect } from "../utils/TagSelect";

import FieldWithError from "@/components/utils/FieldWithError";
import FileUploadWithError from "@/components/utils/FileUploadWithError";

import FileFormatPicker from "./FileFormatPicker";

const CreateTutorialButton = () => {
  const [tutorialData, setTutorialData] = useState({
    name: "",
    description: "",
    thumbnail: null,
    tutorialType: undefined,
    fileTypes: [],
    isPublic: false,
  });
  const [tutorialDataErrors, setTutorialDataErrors] = useState({});

  const [tutorialTypes, setTutorialTypes] = useState([]);
  const [fileTypes, setFileTypes] = useState([]);

  const tutorialProgressRef = useRef(null);
  const navigate = useNavigate();

  const loadTutorialTypes = async () => {
    setTutorialTypes((await api.get("/tags?type=TutorialType", { skipSuccessToast: true })).data.tags);
  };

  const loadFileTypes = async () => {
    const tags = (await api.get("/tags?type=FileType", { skipSuccessToast: true })).data.tags;
    setFileTypes(tags.filter((fileType) => fileType.submissionAllowed));
  };

  const handleChange = (field, value) => {
    setTutorialData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (tutorialDataErrors[field]) {
      const rest = { ...tutorialDataErrors };
      delete rest[field];
      setTutorialDataErrors(rest);
    }
  };

  const handleClear = () => {
    setTutorialData({
      name: "",
      description: "",
      thumbnail: null,
      tutorialType: undefined,
      fileTypes: [],
      isPublic: false,
    });

    setTutorialDataErrors({});
  };

  const handleCreate = async () => {
    const formData = new FormData();
    formData.append("name", tutorialData.name);
    formData.append("description", tutorialData.description);
    if (tutorialData.tutorialType) formData.append("tutorialType", tutorialData.tutorialType);
    tutorialData.fileTypes.forEach((id) => formData.append("fileTypes", id));
    if (tutorialData.thumbnail) formData.append("thumbnail", tutorialData.thumbnail);
    formData.append("visibility", tutorialData.isPublic ? "public" : "hidden");

    const res = await api.post("/tutorials", formData);
    tutorialProgressRef.current = res.data.tutorialProgress;
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Create Tutorial</Button>
      </DialogTrigger>

      <DialogContent className="w-120 max-w-120" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Create Tutorial</DialogTitle>
        </DialogHeader>

        <FieldGroup>
          <FieldWithError fieldName="name" errorsObject={tutorialDataErrors}>
            <Input
              placeholder="Name"
              value={tutorialData.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </FieldWithError>

          <FieldWithError fieldName="description" errorsObject={tutorialDataErrors}>
            <Textarea
              placeholder="Description"
              value={tutorialData.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </FieldWithError>

          <FileUploadWithError
            fieldName="thumbnail"
            fieldNameLabel="Thumbnail"
            errorsObject={tutorialDataErrors}
            dataObject={tutorialData}
            setDataObject={setTutorialData}
            handleChange={handleChange}
            fileTypes="images/*"
          />

          <FieldWithError fieldName="tutorialType" errorsObject={tutorialDataErrors}>
            <Loadable loadData={loadTutorialTypes}>
              <TagSelect
                value={tutorialData.tutorialType}
                onChange={(v) => handleChange("tutorialType", v)}
                tags={tutorialTypes}
                placeholder={"Tutorial Types"}
                extraFields={[{
                  label: "Description",
                  name: "description",
                  startingValue: "",
                  component: (value, onChange) => <Textarea value={value} onChange={e => onChange(e.target.value)} />
                }]}
                onTagUpdate={async tag => {
                  const res = await api.patch(`/tags/${tag._id}`, {tag})

                  if (res?.data?.success) {
                    setTutorialTypes(tutorialTypes.map(tutorialType => tutorialType._id === tag._id ? tag : tutorialType))
                  }
                }}
                onTagDelete={async (id, postDelete) => {
                  const res = await api.delete(`/tags/${id}`)

                  if (res?.data?.success) {
                    postDelete()
                    setTutorialTypes(tutorialTypes.filter(tutorialType => tutorialType._id !== id))
                  }
                }}
                onTagCreate={async (tag, postCreate) => {
                  const res = await api.post(`/tags?type=TutorialType`, {tag})

                  if (res?.data?.success) {
                    postCreate()
                    setTutorialTypes([...tutorialTypes, res.data.tag])
                  }
                }}
                creatable={true}
              />
            </Loadable>
          </FieldWithError>
          <FieldWithError fieldName="fileTypes" errorsObject={tutorialDataErrors}>
            <Loadable loadData={loadFileTypes}>
              <TagSelect
                value={tutorialData.fileTypes}
                onChange={(v) => handleChange("fileTypes", v)}
                tags={fileTypes}
                placeholder={"File Types"}
                multi={true}
                extraFields={[{
                  label: "File Formats",
                  name: "formats",
                  startingValue: [],
                  component: (value, onChange) => <FileFormatPicker value={value} onChange={onChange} />
                }]}
                onTagUpdate={async tag => {
                  const res = await api.patch(`/tags/${tag._id}`, {tag})

                  if (res?.data?.success) {
                    setFileTypes(fileTypes.map(fileType => fileType._id === tag._id ? tag : fileType))
                  }
                }}
                onTagDelete={async (id, postDelete) => {
                  const res = await api.delete(`/tags/${id}`)

                  if (res?.data?.success) {
                    postDelete()
                    setFileTypes(fileTypes.filter(fileType => fileType._id !== id))
                  }
                }}
                onTagCreate={async (tag, postCreate) => {
                  const res = await api.post(`/tags?type=FileType`, {tag})

                  if (res?.data?.success) {
                    postCreate()
                    setFileTypes([...fileTypes, res.data.tag])
                  }
                }}
                creatable={true}
              />
            </Loadable>
          </FieldWithError>

          <div className="flex items-center gap-3">
            <Switch
              checked={tutorialData.isPublic}
              onCheckedChange={(checked) => handleChange("isPublic", checked)}
            />
            <p>Public</p>
          </div>
        </FieldGroup>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClear}>
            Clear
          </Button>

          <SubmitButton
            onClick={handleCreate}
            navigate={() =>
              navigate(
                `/tutorials/${tutorialProgressRef.current.tutorial}/${tutorialProgressRef.current.currentView.mode}/levels`
              )
            }
          >
            Create
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTutorialButton;

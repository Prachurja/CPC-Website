import { useState } from "react";
import { FaCircle } from "react-icons/fa";

import { Button } from "@/components/ui/button";
import api from "@/utils/api";
import Loadable from "@/components/utils/Loadable";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { CreatableSelect } from "../utils/CreatableSelect";

import FieldWithError from "@/components/utils/FieldWithError";
import FileUploadWithError from "@/components/utils/FileUploadWithError";

import { ScrollArea } from "../ui/scroll-area";
import FileFormatPicker from "./FileFormatPicker";

const CreateTutorialButton = () => {
  const [tutorialData, setTutorialData] = useState({
    name: "",
    description: "",
    thumbnail: null,
    tutorialType: "",
  });
  const [tutorialDataErrors, setTutorialDataErrors] = useState({});

  const [tutorialTypes, setTutorialTypes] = useState([]);
  const [fileTypes, setFileTypes] = useState([]);

  const loadTutorialTypes = async () => {
    setTutorialTypes((await api.get("/tags?type=TutorialType", { skipSuccessToast: true })).data.tags);
  };

  const handleChange = (field, value) => {
    setTutorialData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (tutorialDataErrors[field]) {
      const { [field]: _, ...rest } = tutorialDataErrors;
      setTutorialDataErrors(rest);
    }
  };

  const handleClear = () => {
    setTutorialData({
      name: "",
      description: "",
      thumbnail: null,
      tutorialType: "",
    });

    setTutorialDataErrors({});
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Create Tutorial</Button>
      </DialogTrigger>

      <DialogContent className="w-150" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Create Tutorial</DialogTitle>
        </DialogHeader>

        <div className="">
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
              fieldNameLabel="Upload Thumbnail"
              errorsObject={tutorialDataErrors}
              dataObject={tutorialData}
              setDataObject={setTutorialData}
              handleChange={handleChange}
              fileTypes="images/*"
            />

            <FieldWithError fieldName="tutorialType" errorsObject={tutorialDataErrors}>
              <Loadable loadData={loadTutorialTypes}>
                <CreatableSelect
                  tags={tutorialTypes}
                  setTags={setTutorialTypes}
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
                  onTagDelete={async id => {
                    const res = await api.delete(`/tags/${id}`)

                    if (res?.data?.success) {
                      setTutorialTypes(tutorialTypes.filter(tutorialType => tutorialType._id !== id))
                    }
                  }}
                  onTagCreate={async tag => {
                    const res = await api.post(`/tags?type=TutorialType`, {tag})

                    if (res?.data?.success) {
                      setTutorialTypes([...tutorialTypes, tag])
                    }
                  }}
                />
              </Loadable>
            </FieldWithError>
          </FieldGroup>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClear}>
            Clear
          </Button>

          <DialogClose asChild>
            <Button type="button">Create</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTutorialButton;
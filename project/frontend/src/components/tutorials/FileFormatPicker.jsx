import { useState } from "react";

import api from "@/utils/api";
import Loadable from "@/components/utils/Loadable";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";

const FileFormatPicker = ({ tutorialData, setTutorialData }) => {
  const [fileTypes, setFileTypes] = useState([]);

  const loadFileTypes = async () => {
    const fileTypesData = (
      await api.get("/file-types", { skipSuccessToast: true })
    ).data;
    setFileTypes(fileTypesData.fileTypes);
  };

  return (
    <Loadable loadData={loadFileTypes}>
      {fileTypes.map((fileType) => (
        <Field key={fileType._id} orientation="horizontal">
          <Checkbox />

          <FieldContent>
            <FieldLabel>{fileType.displayName}</FieldLabel>

            {fileType.submissionDescription && (
              <FieldDescription>{fileType.submissionDescription}</FieldDescription>
            )}
          </FieldContent>
        </Field>
      ))}
    </Loadable>
  );
};

export default FileFormatPicker;
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { FaUpload } from "react-icons/fa";
import { useRef, useState } from "react";
import { FaFile } from "react-icons/fa";
import FieldWithError from "./FieldWithError";
import { RxCrossCircled } from "react-icons/rx";

const FileUploadField = ({ fieldName, fieldNameLabel, errorsObject, dataObject, setDataObject, handleChange, fileTypes }) => {
  const fileRef = useRef(null);
  const [fileUploaded, setFileUploaded] = useState(false);

  return (
    <FieldWithError fieldName={fieldName} errorsObject={errorsObject} className="relative flex justify-center">
      <Button
        type="button"
        className="gap-3 font-normal h-10 border border-(--input-border)"
        onClick={() => fileRef.current.click()}
      >
        {!fileUploaded ? (
          <>
            <p>Upload {fieldNameLabel}</p>
            <FaUpload />
          </>
        ) : (
          <>
            <FaFile />
            <p>{dataObject[fieldName]?.name}</p>
          </>
        )}
      </Button>
      <Input
        onChange={e => {
          handleChange(fieldName, e.target.files[0]);
          setFileUploaded(true);
        }}
        id={fieldName}
        name={fieldName}
        ref={fileRef}
        type="file"
        className="hidden"
        accept={fileTypes}
      />
      {fileUploaded && <Button variant="ghost" onClick={() => {setFileUploaded(false); setDataObject(prev => {const {profilePicture, ...rest} = prev; return rest})}} className="rounded-full w-min! h-min! px-0! flex-none absolute self-end mr-3"><RxCrossCircled /></Button>}
    </FieldWithError>
  );
};

export default FileUploadField;
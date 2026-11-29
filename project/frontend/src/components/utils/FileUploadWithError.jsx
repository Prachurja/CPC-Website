import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { FaUpload } from "react-icons/fa";
import { useRef, useState } from "react";
import { FaFile } from "react-icons/fa";
import FieldWithError from "./FieldWithError";
import { RxCrossCircled } from "react-icons/rx";
import { Spinner } from "../ui/spinner";
import { IoReload } from "react-icons/io5";

const FileUploadWithError = ({
  fieldName,
  fieldNameLabel,
  errorsObject,
  dataObject,
  setDataObject,
  handleChange,
  fileTypes,
  existingFileName,
  disabled
}) => {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setUploading(true);
    try {
      // 1. Call parent's handleChange (does the upload)
      await handleChange(fieldName, selectedFile);

      // 2. On success: set file in dataObject or internal state
      if (setDataObject) {
        setDataObject(prev => ({ ...prev, [fieldName]: selectedFile }));
      } else {
        setFile(selectedFile);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setUploading(true);
    try {
      if (setDataObject) {
        setDataObject(prev => { const rest = {...prev}; delete rest[fieldName]; return rest; });
      } else {
        setFile(null);
      }
      await handleChange(fieldName, null);
    } finally {
      setUploading(false);
    }
  };

  // A previously-submitted file counts as "has file" so the button shows its name
  const hasFile = file || (dataObject && dataObject[fieldName]) || !!existingFileName;

  return (
    <FieldWithError fieldName={fieldName} errorsObject={errorsObject} className="relative flex justify-center">
      <Button
        variant={errorsObject[fieldName] ? "destructive" : "default"}
        type="button"
        className={`gap-3 font-normal h-10 border border-(--input-border) ${hasFile ? "pr-19" : ""}`}
        onClick={() => fileRef.current.click()}
        disabled={uploading || disabled}
      >
        {!hasFile ? (
          <>
            <p>Upload {fieldNameLabel}</p>
            {uploading ? <Spinner className="size-4" /> : <FaUpload />}
          </>
        ) : (
          <>
            {uploading ? <Spinner className="size-4" /> : <FaFile />}
            <p>{file?.name || dataObject?.[fieldName]?.name || existingFileName}</p>
          </>
        )}
      </Button>
      <Input
        onChange={handleFileChange}
        id={fieldName}
        name={fieldName}
        ref={fileRef}
        type="file"
        className="hidden"
        accept={fileTypes}
        disabled={uploading || disabled}
      />
      {hasFile && <Button variant="ghost" onClick={handleRemove} disabled={uploading || disabled} className="absolute w-5! h-5! p-0! right-3"><RxCrossCircled className="size-5" /></Button>}
      {hasFile && <Button variant="ghost" onClick={() => fileRef.current?.click()} disabled={uploading || disabled} className="absolute w-5! h-5! p-0! right-9"><IoReload className="size-5" /></Button>}
    </FieldWithError>
  );
};

export default FileUploadWithError;
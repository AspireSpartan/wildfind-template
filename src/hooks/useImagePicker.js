import { useRef, useState } from "react";
import { PHOTO_TYPES } from "../constants/photos";
import { imageError } from "../services/images";

// Lets a form offer one optional photo, opened from any button.
// Spread "inputProps" on a file input and call "open" to show the file chooser.
export const useImagePicker = () => {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleChange = ({ target }) => {
    const chosen = target.files[0];
    if (!chosen) return;

    const problem = imageError(chosen);
    if (problem) {
      alert(problem);
      target.value = "";
      return;
    }

    setFile(chosen);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(chosen);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return {
    file,
    preview,
    open: () => inputRef.current?.click(),
    reset,
    inputProps: {
      ref: inputRef,
      type: "file",
      accept: PHOTO_TYPES.join(","),
      onChange: handleChange,
      hidden: true,
    },
  };
};

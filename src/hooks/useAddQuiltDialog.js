import { useCallback, useEffect, useMemo, useState } from "react";

const STATUS_OPTIONS = ["In progress", "Complete", "Paused"];
const TOP_OPTIONS = [
  "machine pieced",
  "hand pieced",
  "applique",
  "wholecloth",
  "hybrid",
];
const QUILTING_OPTIONS = ["hand quilted", "machine quilted", "hybrid"];

export function useAddQuiltDialog({ isOpen, onSubmit, quilt }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState(STATUS_OPTIONS[0]);
  const [top, setTop] = useState(TOP_OPTIONS[0]);
  const [filler, setFiller] = useState("");
  const [bottom, setBottom] = useState("");
  const [quilting, setQuilting] = useState(QUILTING_OPTIONS[0]);
  const [designedBy, setDesignedBy] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [localError, setLocalError] = useState(null);

  const resetForm = useCallback(() => {
    setName("");
    setStatus(STATUS_OPTIONS[0]);
    setTop(TOP_OPTIONS[0]);
    setFiller("");
    setBottom("");
    setQuilting(QUILTING_OPTIONS[0]);
    setDesignedBy("");
    setCreatedBy("");
    setNotes("");
    setFile(null);
    setLocalError(null);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
      return;
    }

    if (quilt) {
      setName(quilt.name || "");
      setStatus(quilt.status || STATUS_OPTIONS[0]);
      setTop(quilt.construction?.top || TOP_OPTIONS[0]);
      setFiller(quilt.construction?.filler || "");
      setBottom(quilt.construction?.bottom || "");
      setQuilting(quilt.quilting || QUILTING_OPTIONS[0]);
      setDesignedBy(quilt.designed_by || "");
      setCreatedBy(quilt.created_by || "");
      setNotes(quilt.notes || "");
      setFile(null);
      setLocalError(null);
    } else {
      resetForm();
    }
  }, [isOpen, quilt, resetForm]);

  const previewUrl = useMemo(() => {
    if (file) {
      return URL.createObjectURL(file);
    }

    return quilt?.image_url || null;
  }, [file, quilt?.image_url]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      if (!name.trim()) {
        setLocalError("Quilt name is required.");
        return;
      }

      if (!file) {
        setLocalError("Please upload an image for the quilt.");
        return;
      }

      setLocalError(null);

      const payload = {
        name: name.trim(),
        status,
        construction: {
          top,
          filler: filler.trim(),
          bottom: bottom.trim(),
        },
        quilting,
        designedBy: designedBy.trim(),
        createdBy: createdBy.trim(),
        notes: notes.trim(),
        image: file,
      };

      await onSubmit(payload);
    },
    [
      name,
      status,
      top,
      filler,
      bottom,
      quilting,
      designedBy,
      createdBy,
      notes,
      file,
      onSubmit,
    ],
  );

  return {
    STATUS_OPTIONS,
    TOP_OPTIONS,
    QUILTING_OPTIONS,
    name,
    status,
    top,
    filler,
    bottom,
    quilting,
    designedBy,
    createdBy,
    notes,
    file,
    localError,
    previewUrl,
    setName,
    setStatus,
    setTop,
    setFiller,
    setBottom,
    setQuilting,
    setDesignedBy,
    setCreatedBy,
    setNotes,
    setFile,
    handleSubmit,
  };
}

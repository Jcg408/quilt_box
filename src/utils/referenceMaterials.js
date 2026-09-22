export const buildFolderOptions = (folder, parentPath = "Main", options = []) => {
  if (!folder) return options;

  options.push({
    value: folder.id,
    label: parentPath === "Main" ? folder.name : `${parentPath} / ${folder.name}`,
  });

  (folder.subfolders || []).forEach((subfolder) => {
    buildFolderOptions(
      subfolder,
      parentPath === "Main" ? folder.name : `${parentPath} / ${folder.name}`,
      options,
    );
  });

  return options;
};

export const findFolderById = (folder, targetId) => {
  if (!folder) return null;
  if (folder.id === targetId) return folder;

  for (const subfolder of folder.subfolders || []) {
    const match = findFolderById(subfolder, targetId);
    if (match) return match;
  }

  return null;
};

export const formatFileDescription = (description) => {
  const text = typeof description === "string" ? description : "";
  return text.length > 25 ? `${text.slice(0, 25)}...` : text;
};

export const INITIAL_FILETYPES = [
  {
    displayName: "Image",
    systemName: "image",
    submissionDescription: "",
    formats: [".jpg", ".jpeg", ".png", ".webp"],
    color: "#F59E0B",
    contentAllowed: true,
    submissionAllowed: true,
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
  {
    displayName: "Video",
    systemName: "video",
    formats: [".mp4", ".mov", ".webm"],
    color: "#EC4899",
    contentAllowed: true,
    submissionAllowed: true,
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
  {
    displayName: "YouTube URL",
    systemName: "youtubeUrl",
    formats: [],
    color: "#EF4444",
    contentAllowed: true,
    submissionAllowed: false,
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
  {
    displayName: "Python",
    systemName: "python",
    formats: [".py"],
    color: "#3B82F6",
    contentAllowed: false,
    submissionAllowed: true,
    editPermissions: {
      renamable: false,
      deletable: false,
    }
  },
  {
    displayName: "Scratch",
    systemName: "scratch",
    formats: [".sb3"],
    color: "#F97316",
    contentAllowed: false,
    submissionAllowed: true,
    editPermissions: {
      renamable: false,
      deletable: false,
    }
  }
];
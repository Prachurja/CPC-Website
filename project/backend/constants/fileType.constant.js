export const INITIAL_FILETYPES = [
  {
    displayName: "Image",
    systemName: "image",
    submissionDescription: "",
    formats: [".jpg", ".jpeg", ".png", ".webp"],
    color: "#F59E0B",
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
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
  {
    displayName: "Youtube URL",
    systemName: "youtubeUrl",
    formats: [],
    submissionExcluded: true,
    color: "#EF4444",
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
    editPermissions: {
      renamable: false,
      deletable: false,
    }
  }
];
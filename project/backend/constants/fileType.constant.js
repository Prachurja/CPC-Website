export const INITIAL_FILETYPES = [
  {
    displayName: "Image",
    systemName: "image",
    submissionDescription: "",
    formats: [".jpg", ".jpeg", ".png", ".webp"]
  },
  {
    displayName: "Video",
    systemName: "video",
    formats: [".mp4", ".mov", ".webm"]
  },
  {
    displayName: "Youtube URL",
    systemName: "youtubeUrl",
    formats: [],
    submissionExcluded: true
  },
  {
    displayName: "Python",
    systemName: "python",
    formats: [".py"]
  },
  {
    displayName: "Scratch",
    systemName: "scratch",
    formats: [".sb3"]
  }
];
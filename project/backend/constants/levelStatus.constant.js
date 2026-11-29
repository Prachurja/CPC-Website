export const INITIAL_LEVELSTATUSES = [
  {
    displayName: "Pending",
    systemName: "pending",
    points: 5,
    color: "#ffae00",
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
  {
    displayName: "Accepted",
    systemName: "accepted",
    points: 10,
    color: "#22c55e",
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
  {
    displayName: "Rejected",
    systemName: "rejected",
    points: 0,
    color: "#ef4444",
    editPermissions: {
      renamable: false,
      deletable: false,
    },
  },
];
import { useState } from "react";

export default function usePagination(items, rowsPerPage = 10) {
  const [page, setPage] = useState(1);

  const pageCount = Math.max(1, Math.ceil(items.length / rowsPerPage));
  const start = (page - 1) * rowsPerPage;
  const currentItems = items.slice(start, start + rowsPerPage);

  return { page, setPage, pageCount, currentItems };
}

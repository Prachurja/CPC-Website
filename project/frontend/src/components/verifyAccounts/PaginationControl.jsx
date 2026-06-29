import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const GROUP_SIZE = 5

const PaginationControl = ({ page, setPage, pageCount }) => {
  if (pageCount <= 1) return null

  const currentGroup = Math.floor((page - 1) / GROUP_SIZE)
  const groupStart = currentGroup * GROUP_SIZE + 1
  const groupEnd = Math.min(groupStart + GROUP_SIZE - 1, pageCount)

  const pageNumbers = []
  for (let i = groupStart; i <= groupEnd; i++) {
    pageNumbers.push(i)
  }

  const hasPrevious = page > 1
  const hasNext = page < pageCount
  const hasEllipsisStart = groupStart > 1
  const hasEllipsisEnd = groupEnd < pageCount

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => hasPrevious && setPage(page - 1)}
            className={
              hasPrevious
                ? "cursor-pointer"
                : "pointer-events-none opacity-50"
            }
          />
        </PaginationItem>

        {hasEllipsisStart && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}

        {pageNumbers.map((number) => (
          <PaginationItem key={number}>
            <PaginationLink
              isActive={page === number}
              onClick={() => setPage(number)}
              className="cursor-pointer"
            >
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}

        {hasEllipsisEnd && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}

        <PaginationItem>
          <PaginationNext
            onClick={() => hasNext && setPage(page + 1)}
            className={
              hasNext
                ? "cursor-pointer"
                : "pointer-events-none opacity-50"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export default PaginationControl
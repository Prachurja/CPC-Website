import PaginationControl from "@/components/verifyAccounts/PaginationControl"
import { UserTable } from "@/components/verifyAccounts/UserTable"
import { useState } from "react"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroupControl } from "@/components/verifyAccounts/ToggleGroupControl"


export const VerifyAccounts = () => {
  const [page, setPage] = useState(1)
  const [pageCount, setPageCount] = useState()
  const [usersLoading, setUsersLoading] = useState(true)
  
  return (
    <>
      <UserTable page={page} usersLoading={usersLoading} setUsersLoading={setUsersLoading} setPageCount={setPageCount} rowsPerPage={10} />
      {usersLoading ? <Spinner /> : <PaginationControl page={page} setPage={setPage} pageCount={pageCount} />}
    </>
  )
}


export default VerifyAccounts
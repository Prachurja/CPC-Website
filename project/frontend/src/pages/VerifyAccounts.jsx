import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useState } from "react"
import api from "@/utils/api"
import { ToggleGroupControl } from "@/components/verifyAccounts/ToggleGroupControl"
import PaginationControl from "@/components/verifyAccounts/PaginationControl"
import getClassLabel from "@/utils/getClassLabel"
import { Input } from "@/components/ui/input"
import SubmitButton from "@/components/utils/SubmitButton"
import Loadable from "@/components/utils/Loadable"
import usePagination from "@/hooks/usePagination"

export const VerifyAccounts = () => {
  const [users, setUsers] = useState([])

  const { page, setPage, pageCount, currentItems } = usePagination(users, 10)

  const loadUsers = async () => {
    const allUsers = (await api.get("/users/membership", { skipSuccessToast: true })).data.users
    setUsers(allUsers)
  }

  const handleChange = (userId, value) => {
    setUsers(users.map((user) => user._id === userId ? value : user))
  }

  return (
    <Loadable loadData={loadUsers}>
      <ScrollArea>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Email Verification Status</TableHead>
              <TableHead>Account Type</TableHead>
              <TableHead>Account Verification Status</TableHead>
              <TableHead>Account Verification Message</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentItems.map((user) => {
              return (
                <TableRow key={user._id}>
                  <TableCell>{user.fullName}</TableCell>
                  <TableCell>{getClassLabel(user.graduationYear, true)}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <ToggleGroupControl
                      items={{ accepted: "Accepted", pending: "Pending", rejected: "Rejected" }}
                      value={user.verification.email.status}
                      disabled
                    />
                  </TableCell>
                  <TableCell>
                    <ToggleGroupControl
                      items={{ student: "Student", moderator: "Moderator", admin: "Admin" }}
                      value={user.role}
                      onValueChange={(val) => handleChange(user._id, { ...user, role: val })}
                    />
                  </TableCell>
                  <TableCell>
                    <ToggleGroupControl
                      items={{ accepted: "Accepted", pending: "Pending", rejected: "Rejected" }}
                      value={user.verification.account.status}
                      onValueChange={(val) => handleChange(user._id, { ...user, verification: {
                        ...user.verification,
                        account: {
                          ...user.verification.account,
                          status: val
                        }
                      } })}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={user.verification.account.message}
                      onChange={(e) => handleChange(user._id, { ...user, verification: {
                        ...user.verification,
                        account: {
                          ...user.verification.account,
                          message: e.target.value
                        }
                      } })}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </ScrollArea>
      <PaginationControl page={page} setPage={setPage} pageCount={pageCount} />
      <SubmitButton onClick={() => api.patch("/users/membership", { users })}>Save Changes</SubmitButton>
    </Loadable>
  )
}

export default VerifyAccounts

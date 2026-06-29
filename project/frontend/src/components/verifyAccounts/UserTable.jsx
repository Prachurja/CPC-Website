import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "../ui/scroll-area"
import { useEffect, useState } from "react"
import api from "@/utils/api"
import { ToggleGroupControl } from "./ToggleGroupControl"
import getClassLabel from "@/utils/getClassLabel"
import { Spinner } from "../ui/spinner"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import callWithLoading from "@/utils/callWithLoading"
import SubmitButton from "../utils/SubmitButton"

export const UserTable = ({ page, usersLoading, setUsersLoading, setPageCount, rowsPerPage }) => {
    const [users, setUsers] = useState([])

    useEffect(() => {
        callWithLoading(async () => {
            const allUsers = (await api.get("/users/admin", { skipSuccessToast: true })).data.users
            setUsers(allUsers)
            setPageCount(Math.ceil(allUsers.length / rowsPerPage))
        }, setUsersLoading)
    }, [])

    const handleChange = (index, value) => {
        setUsers(users.map((user, i) => i == index ? value : user))
    }

    const [updatingMembership, setUpdatingMembership] = useState(false)

    return (
        <>
            {usersLoading ? <Spinner /> :
            <>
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
                        {Array.from({ length: rowsPerPage }, (_, i) => (page - 1) * rowsPerPage + i).filter(i => i < users.length).map(i => {
                            return (
                                <TableRow key={users[i]._id}>
                                    <TableCell>{users[i].fullName}</TableCell>
                                    <TableCell>{getClassLabel(users[i].graduationYear, true)}</TableCell>
                                    <TableCell>{users[i].email}</TableCell>
                                    <TableCell>
                                        <ToggleGroupControl
                                            items={{ verified: "Verified", pending: "Pending", rejected: "Rejected" }}
                                            value={users[i].verification.email.status}
                                            disabled
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <ToggleGroupControl
                                            items={{ student: "Student", moderator: "Moderator", admin: "Admin" }}
                                            value={users[i].role}
                                            onValueChange={(val) => handleChange(i, {...users[i], role: val})}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <ToggleGroupControl
                                            items={{ verified: "Verified", pending: "Pending", rejected: "Rejected" }}
                                            value={users[i].verification.account.status}
                                            onValueChange={(val) => handleChange(i, {...users[i], verification: {
                                                ...users[i].verification,
                                                account: {
                                                    ...users[i].verification.account,
                                                    status: val
                                                }
                                            }})}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            value={users[i].verification.account.message}
                                            onChange={(e) => handleChange(i, {...users[i], verification: {
                                                ...users[i].verification,
                                                account: {
                                                    ...users[i].verification.account,
                                                    message: e.target.value
                                                }
                                            }})}
                                        />
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </ScrollArea>
            <SubmitButton onClick={() => {
                callWithLoading(async () => {
                    await api.patch("/users/updateUsersMembership", {users})
                }, setUpdatingMembership)
            }} loading={updatingMembership}>Save Changes</SubmitButton>
            </>
            }
        </>
    )
}
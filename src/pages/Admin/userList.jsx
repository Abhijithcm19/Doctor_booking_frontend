import { useState } from "react";
import { toast } from "react-toastify";
import adminApi from "../../utils/adminApi";
import useAdminList from "../../hooks/useAdminList";
import AdminTable, {
  Missing,
  Person,
  Status,
  TableButton,
} from "../../componets/Admin/AdminTable";

const FILTERS = [
  { label: "All", match: () => true },
  { label: "Active", match: (user) => !user.isBlocked },
  { label: "Blocked", match: (user) => user.isBlocked },
];

const UserList = () => {
  const { rows, status, reload } = useAdminList(
    "/users",
    (body) => body.AllUsers
  );
  const [savingId, setSavingId] = useState(null);

  const toggleBlock = async ({ _id, name, isBlocked }) => {
    setSavingId(_id);
    try {
      await adminApi.put(`/users/block-toggle/${_id}`);
      toast.success(`${name} ${isBlocked ? "unblocked" : "blocked"}`);
      await reload();
    } catch (error) {
      console.error("Error changing the block status:", error);
      toast.error(`Could not update ${name}. Please try again.`);
    } finally {
      setSavingId(null);
    }
  };

  const columns = [
    { label: "Patient", render: (user) => <Person {...user} /> },
    { label: "Phone", render: ({ phone }) => phone || <Missing /> },
    {
      label: "Gender",
      render: ({ gender }) =>
        gender ? <span className="capitalize">{gender}</span> : <Missing />,
    },
    {
      label: "Joined",
      render: ({ createdAt }) =>
        new Date(createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
    },
    {
      label: "Status",
      render: ({ isBlocked }) => (
        <Status type={isBlocked ? "bad" : "good"}>
          {isBlocked ? "Blocked" : "Active"}
        </Status>
      ),
    },
    {
      label: "Action",
      action: true,
      render: (user) => (
        <TableButton
          tone={user.isBlocked ? "plain" : "danger"}
          disabled={savingId === user._id}
          onClick={() => toggleBlock(user)}
        >
          {user.isBlocked ? "Unblock" : "Block"}
        </TableButton>
      ),
    },
  ];

  return (
    <AdminTable
      title="Patients"
      noun="patients"
      columns={columns}
      rows={rows}
      status={status}
      filters={FILTERS}
      searchText={({ name, email, phone }) => `${name} ${email} ${phone || ""}`}
    />
  );
};

export default UserList;

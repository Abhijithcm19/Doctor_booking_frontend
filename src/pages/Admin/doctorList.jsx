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

const STATUS = {
  approved: { type: "good", text: "Approved" },
  pending: { type: "waiting", text: "Pending" },
  cancelled: { type: "bad", text: "Cancelled" },
};

const FILTERS = [
  { label: "All", match: () => true },
  ...Object.entries(STATUS).map(([value, { text }]) => ({
    label: text,
    match: (doctor) => doctor.isApproved === value,
  })),
];

const DoctorList = () => {
  const { rows, status, reload } = useAdminList("/doctors", (body) => body.data);
  const [savingId, setSavingId] = useState(null);

  const toggleApproval = async ({ _id, name, isApproved }) => {
    setSavingId(_id);
    try {
      await adminApi.put(`/doctors/${_id}`);
      toast.success(
        isApproved === "approved"
          ? `Approval cancelled for ${name}`
          : `${name} approved`
      );
      await reload();
    } catch (error) {
      console.error("Error changing the approval status:", error);
      toast.error(`Could not update ${name}. Please try again.`);
    } finally {
      setSavingId(null);
    }
  };

  const columns = [
    { label: "Doctor", render: (doctor) => <Person {...doctor} /> },
    {
      label: "Qualification",
      render: ({ qualifications }) => qualifications?.[0]?.degree || <Missing />,
    },
    {
      label: "Experience",
      render: ({ experiences }) => {
        const years = experiences?.[0]?.year;
        return years ? (
          `${years} ${years === "1" ? "year" : "years"}`
        ) : (
          <Missing />
        );
      },
    },
    {
      label: "Fee",
      render: ({ ticketPrice }) =>
        ticketPrice ? `₹${ticketPrice.toLocaleString("en-IN")}` : <Missing />,
    },
    {
      label: "Status",
      render: ({ isApproved }) => (
        <Status type={STATUS[isApproved].type}>{STATUS[isApproved].text}</Status>
      ),
    },
    {
      label: "Action",
      action: true,
      render: (doctor) => {
        const approved = doctor.isApproved === "approved";
        return (
          <TableButton
            tone={approved ? "danger" : "plain"}
            disabled={savingId === doctor._id}
            onClick={() => toggleApproval(doctor)}
          >
            {approved ? "Cancel approval" : "Approve"}
          </TableButton>
        );
      },
    },
  ];

  return (
    <AdminTable
      title="Doctors"
      noun="doctors"
      columns={columns}
      rows={rows}
      status={status}
      filters={FILTERS}
      searchText={({ name, email, qualifications }) =>
        `${name} ${email} ${qualifications?.[0]?.degree || ""}`
      }
    />
  );
};

export default DoctorList;

import useAdminList from "../../hooks/useAdminList";
import AdminTable, {
  Missing,
  Person,
  Status,
} from "../../componets/Admin/AdminTable";

const isUpcoming = ({ appointmentDate }) =>
  new Date(appointmentDate) > new Date();

const FILTERS = [
  { label: "All", match: () => true },
  { label: "Upcoming", match: isUpcoming },
  { label: "Past", match: (booking) => !isUpcoming(booking) },
];

const Booking = () => {
  const { rows, status } = useAdminList("/bookings", (body) => body.data);

  const columns = [
    {
      label: "Patient",
      render: ({ user }) =>
        user ? <Person {...user} /> : <Missing>Deleted account</Missing>,
    },
    {
      label: "Doctor",
      render: ({ doctor }) =>
        doctor?.name || <Missing>Deleted account</Missing>,
    },
    {
      label: "Appointment",
      render: ({ appointmentDate }) =>
        new Date(appointmentDate).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }),
    },
    { label: "Paid", render: ({ ticketPrice }) => `₹${ticketPrice}` },
    {
      label: "Payment ID",
      render: ({ razorpay_payment_id }) => (
        <span className="text-[14px] [overflow-wrap:anywhere]">
          {razorpay_payment_id}
        </span>
      ),
    },
    {
      label: "Status",
      render: (booking) =>
        isUpcoming(booking) ? (
          <Status type="good">Upcoming</Status>
        ) : (
          <Status type="waiting">Past</Status>
        ),
    },
  ];

  return (
    <AdminTable
      title="Bookings"
      noun="bookings"
      columns={columns}
      rows={rows}
      status={status}
      filters={FILTERS}
      searchText={({ user, doctor, razorpay_payment_id }) =>
        `${user?.name || ""} ${user?.email || ""} ${
          doctor?.name || ""
        } ${razorpay_payment_id}`
      }
    />
  );
};

export default Booking;

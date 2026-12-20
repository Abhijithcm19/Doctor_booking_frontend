import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useAdminList from "../../hooks/useAdminList";
import { Person } from "../../componets/Admin/AdminTable";

const DAYS = 14;

const countByDay = (bookings) =>
  Array.from({ length: DAYS }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (DAYS - 1 - i));
    return {
      day: day.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      Bookings: bookings.filter(
        ({ createdAt }) =>
          new Date(createdAt).toDateString() === day.toDateString()
      ).length,
    };
  });

const Home = () => {
  const doctors = useAdminList("/doctors", (body) => body.data);
  const patients = useAdminList("/users", (body) => body.AllUsers);
  const services = useAdminList("/services");
  const bookings = useAdminList("/bookings", (body) => body.data);

  const totals = [
    { label: "Doctors", to: "/admin/doctors", list: doctors },
    { label: "Patients", to: "/admin/users", list: patients },
    { label: "Services", to: "/admin/services", list: services },
    { label: "Bookings", to: "/admin/bookings", list: bookings },
  ];
  const pending = doctors.rows.filter((d) => d.isApproved === "pending");

  return (
    <div>
      <h1 className="text-[26px] leading-9 font-bold text-headingColor">
        Dashboard
      </h1>

      <div className="mt-5 grid grid-cols-2 bg-primaryColor text-white lg:grid-cols-4">
        {totals.map(({ label, to, list }) => (
          <Link key={to} to={to} className="p-5 hover:bg-[#0052cc] lg:p-6">
            <span className="block text-[36px] font-bold leading-none lg:text-[44px]">
              {list.status === "ready" ? list.rows.length : "–"}
            </span>
            <span className="mt-2 block text-[16px] font-medium">{label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0">
          <h2 className="text-[20px] font-bold text-headingColor">
            Bookings made in the last {DAYS} days
          </h2>
          {bookings.status === "error" ? (
            <p className="mt-4 text-textColor">Could not load the bookings.</p>
          ) : (
            <div className="mt-4 h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={countByDay(bookings.rows)}
                  margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} stroke="#d5e0ef" />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "#4E545F", fontSize: 13 }}
                    tickLine={false}
                    axisLine={{ stroke: "#181A1E" }}
                    minTickGap={12}
                  />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, (max) => Math.max(max, 4)]}
                    tick={{ fill: "#4E545F", fontSize: 13 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip cursor={{ fill: "#f2f7ff" }} />
                  <Bar dataKey="Bookings" fill="#01B5C5" maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h2 className="text-[20px] font-bold text-headingColor">
            Doctors waiting for approval
          </h2>
          {pending.length === 0 ? (
            <p className="mt-4 text-textColor">
              {doctors.status === "ready"
                ? "No one is waiting right now."
                : doctors.status === "error"
                ? "Could not load the doctors."
                : "Loading..."}
            </p>
          ) : (
            <>
              <ul className="mt-4 border-t border-[#d5e0ef] text-textColor">
                {pending.slice(0, 4).map((doctor) => (
                  <li
                    key={doctor._id}
                    className="border-b border-[#d5e0ef] py-3"
                  >
                    <Person {...doctor} />
                  </li>
                ))}
              </ul>
              <Link
                to="/admin/doctors"
                className="mt-4 inline-block font-semibold text-primaryColor hover:underline"
              >
                Review {pending.length}{" "}
                {pending.length === 1 ? "doctor" : "doctors"}
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;

import { Link, NavLink } from "react-router-dom";
import {
  BsCalendarCheck,
  BsClipboard2Pulse,
  BsGrid1X2,
  BsPeople,
  BsPersonBadge,
  BsXLg,
} from "react-icons/bs";
import { MdLogout } from "react-icons/md";
import { clearAdminToken } from "../../utils/adminApi";
import logo from "../../assets/images/logo.png";

const LINKS = [
  { to: "/admin", text: "Dashboard", Icon: BsGrid1X2 },
  { to: "/admin/doctors", text: "Doctors", Icon: BsPersonBadge },
  { to: "/admin/users", text: "Patients", Icon: BsPeople },
  { to: "/admin/services", text: "Services", Icon: BsClipboard2Pulse },
  { to: "/admin/bookings", text: "Bookings", Icon: BsCalendarCheck },
];

const ITEM =
  "flex min-h-[48px] items-center gap-3 px-6 text-[16px] font-semibold";

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-20 bg-headingColor/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-30 w-60 flex-col overflow-y-auto bg-primaryColor lg:flex ${
          open ? "flex" : "hidden"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-r border-[#d5e0ef] bg-white pl-6 pr-2 lg:h-20">
          <img src={logo} alt="Medimate" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-[18px] text-headingColor lg:hidden"
          >
            <BsXLg />
          </button>
        </div>

        <nav className="mt-4 flex flex-1 flex-col" onClick={onClose}>
          {LINKS.map(({ to, text, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `${ITEM} ${
                  isActive
                    ? "bg-white text-primaryColor"
                    : "text-white hover:bg-[#0052cc]"
                }`
              }
            >
              <Icon className="text-[20px]" />
              {text}
            </NavLink>
          ))}
          <Link
            to="/admin/login"
            onClick={clearAdminToken}
            className={`${ITEM} mb-4 mt-auto text-white hover:bg-[#0052cc]`}
          >
            <MdLogout className="text-[20px]" />
            Logout
          </Link>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;

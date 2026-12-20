import { BsList } from "react-icons/bs";
import logo from "../../assets/images/logo.png";

// Top bar for phones and tablets; on wide screens the sidebar is always there
function Header({ onOpenMenu }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b-2 border-primaryColor bg-white px-4 sm:px-6 lg:hidden">
      <img src={logo} alt="Medimate" />
      <button
        type="button"
        aria-label="Open menu"
        onClick={onOpenMenu}
        className="-mr-2 flex h-11 w-11 items-center justify-center text-[28px] text-headingColor"
      >
        <BsList />
      </button>
    </header>
  );
}

export default Header;

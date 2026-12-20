import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "../../../componets/Admin/adminHeader";
import Sidebar from "../../../componets/Admin/Sidebar";

const AdminOutlet = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white lg:pl-60">
      <Header onOpenMenu={() => setMenuOpen(true)} />
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminOutlet;

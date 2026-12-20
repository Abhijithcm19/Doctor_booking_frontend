import { useState } from "react";
import { toast } from "react-toastify";
import { BASE_URL } from "../../config.js";
import { useNavigate } from "react-router-dom";
import { saveAdminToken } from "../../utils/adminApi";

import logo from "../../assets/images/logo.png";
import loginImg from "../../assets/images/log2.jpg";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const submitHandler = async (event) => {
    event.preventDefault();

    try {
      const res = await fetch(`${BASE_URL}/admin/login`, {
        method: "post",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message);
      }
      saveAdminToken(result.token);
      toast.success(result.message);
      navigate("/admin");
    } catch (err) {
      if (err.message === "Unauthorized") {
        toast.error("Invalid email or password.");
      } else {
        toast.error("Invalid email or password.. Please try again later.");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 h-screen w-full">
      <div className="hidden sm:block">
        <img className="w-full h-full object-cover" src={loginImg} alt="" />
      </div>

      <div className="flex flex-col justify-center bg-white px-5">
        <form
          className="mx-auto w-full max-w-[400px]"
          onSubmit={submitHandler}
        >
          <img src={logo} alt="Medimate" />
          <h1 className="mb-6 mt-8 text-[26px] font-bold leading-9 text-headingColor">
            Admin login
          </h1>
          <div className="flex flex-col py-3">
            <label htmlFor="email" className="font-semibold text-headingColor">
              Email
            </label>
            <input
              className="border-b border-solid border-[#0066ff61] bg-transparent py-3 text-[16px] text-headingColor focus:border-primaryColor focus:outline-none"
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="flex flex-col py-3">
            <label
              htmlFor="password"
              className="font-semibold text-headingColor"
            >
              Password
            </label>
            <input
              className="border-b border-solid border-[#0066ff61] bg-transparent py-3 text-[16px] text-headingColor focus:border-primaryColor focus:outline-none"
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
            />
          </div>

          <button
            type="submit"
            className="mt-7 min-h-[48px] w-full rounded bg-primaryColor text-[18px] font-semibold text-white hover:bg-[#0052cc]"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

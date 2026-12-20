import React, { useEffect, useRef, useContext } from "react";
import startIcon from "../../assets/images/Star.png";
import { Link } from "react-router-dom";
import { BsArrowRight } from "react-icons/bs";
import { authContext } from "../../context/AuthContext.jsx";

const DoctorCard = ({ doctor }) => {
  const { user, role, token } = useContext(authContext);

  const {
    name,
    _id,
    averageRating,
    totalRating,
    photo,
    totalPatients,
  } = doctor;
  const degree = doctor.qualifications?.[0]?.degree;
  const hospital = doctor.experiences?.[0]?.hospital;

  return (
    <div className="p-3 lg:p-5">
      <img
        src={photo}
        alt=""
        style={{
          width: "300px",
          height: "300px",
          objectFit: "cover",
          borderRadius: "10px",
        }}
      />

      <h2 className="text-[18px] leading-[30px] lg:text-[26px] lg:leading-9 text-headingColor front-[700] mt-3 lg:mt-5">
        {name}
      </h2>

      <div className="mt-2 lg:mt-4 flex items-center justify-between">
        {degree && (
          <span className="bg-[#CCF0F3] text-irisBlueColor py-1 px-2 lg:px-6 text-[12px] leading-4 lg:text-[16px] lg:leading-7 font-semibold rounded">
            {degree}
          </span>
        )}

        <div className="flex items-center gap-[6px]">
          <span className="flex items-center gap-[6px] text-[14px] leading-6 lg:text-[16px] lg:leading-7 font-semibold text-headingColor">
            <img src={startIcon} alt="" /> {averageRating}
          </span>
          <span className="text-[14px] leading-6 lg:text-[16px] lg:leading-7 font-[400] text-textColor">
            ({totalRating})
          </span>
        </div>
      </div>

      <div className="mt-[18px] lg:mt-5 flex items-center justify-between">
        <div>
          {totalPatients > 0 && (
            <h3 className="text-[16px] leading-7 lg:text-[18px] lg:leading-[30px] font-semibold text-headingColor">
              {totalPatients} {totalPatients === 1 ? "patient" : "patients"}
            </h3>
          )}
          {hospital && (
            <p className="text-[14px] leading-6 font-[400] text-textColor">
              At {hospital}
            </p>
          )}
        </div>
        {role !== "doctor" && (
          <Link
            to={`/doctors/${_id}`}
            className="w-[44px] h-[44px] rounded-full border border-solid border-[#181A1E] 
                   flex items-center justify-center group hover:bg-primaryColor hover:border-none"
          >
            <BsArrowRight className="group-hover:text-white w-6 h-5" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default DoctorCard;

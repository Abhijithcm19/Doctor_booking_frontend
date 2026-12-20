import Loading from "../../componets/Loader/Loading";
import { formateDate } from "../../utils/formateDate";

// Dates are saved as midnight UTC, so read them back in UTC
const formatDay = (date) =>
  formateDate(date, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const formatPeriod = ({ startingDate, endDate }) => {
  if (startingDate && endDate) {
    return `${formatDay(startingDate)} - ${formatDay(endDate)}`;
  }
  if (startingDate) return `From ${formatDay(startingDate)}`;
  if (endDate) return `Until ${formatDay(endDate)}`;
  return "";
};

const DoctorAbout = ({ doctorDetails }) => {
  if (!doctorDetails) {
    return <Loading />;
  }

  const { name, about } = doctorDetails;
  // The profile form can save entries with nothing filled in
  const qualifications = (doctorDetails.qualifications || []).filter(
    (item) => item.degree || item.university
  );
  const experiences = (doctorDetails.experiences || []).filter(
    (item) => item.position || item.hospital
  );

  return (
    <div>
      <div>
        <h3 className="text-[20px] leading-[30px] text-headingColor font-semibold flex flex-wrap items-center gap-x-2">
          About
          <span className="text-irisBlueColor font-bold text-[24px] leading-9">
            {name}
          </span>
        </h3>
        <p className="text__para">
          {about || "This doctor has not added a description yet."}
        </p>
      </div>

      {qualifications.length > 0 && (
        <div className="mt-12">
          <h3 className="text-[20px] leading-[30px] text-headingColor font-semibold">
            Education
          </h3>

          <ul className="pt-4 md:p-5">
            {qualifications.map((item, index) => (
              <li
                key={item._id || index}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-end md:gap-5 mb-[30px]"
              >
                <div>
                  <span className="text-irisBlueColor text-[15px] leading-6 font-semibold">
                    {formatPeriod(item)}
                  </span>
                  <p className="text-[16px] leading-6 font-medium text-textColor">
                    {item.degree}
                  </p>
                </div>
                <p className="text-[14px] leading-5 font-medium text-textColor">
                  {item.university}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {experiences.length > 0 && (
        <div className="mt-12">
          <h3 className="text-[20px] leading-[30px] text-headingColor font-semibold">
            Experience
          </h3>

          <ul className="grid sm:grid-cols-2 gap-[30px] pt-4 md:p-5">
            {experiences.map((item, index) => (
              <li
                key={item._id || index}
                className="p-4 rounded bg-[#fff9ea]"
              >
                <span className="text-yellowColor text-[15px] leading-6 font-semibold">
                  {formatPeriod(item)}
                </span>
                <p className="text-[16px] leading-6 font-medium text-textColor">
                  {item.position}
                </p>
                <p className="text-[14px] leading-5 font-medium text-textColor">
                  {item.hospital}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DoctorAbout;

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "../../componets/Loader/Loading";
import { BASE_URL, getToken } from "../../config";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";
import { HashLoader } from "react-spinners";
import {
  formatHours,
  formatTime,
  getStartTimes,
  getWorkingHours,
  isWorkingDay,
} from "../../utils/appointmentSlots";

const SidePanel = ({ doctorDetails }) => {
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState();
  const [startTime, setStartTime] = useState(null);
  const [isSlotAvailable, setIsSlotAvailable] = useState(false);
  const [loadingCheckAvailability, setLoadingCheckAvailability] =
    useState(false);
  const [loadingPayment, setLoadingPayment] = useState(false);
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  if (!doctorDetails) {
    return <Loading />;
  }
  const { _id, ticketPrice, timeSlots, photo, name } = doctorDetails;
  const razokey = "rzp_test_M9VQH9IQRRuHNb";

  const paymentHandler = async (e) => {
    setLoadingPayment(true);

    if (!selectedDate || !startTime) {
      toast.error("Please select both date and start time.");
      setLoadingPayment(false);
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/users/payments`, {
        method: "POST",
        body: JSON.stringify({
          doctorId: _id,
          date: moment(selectedDate).format("YYYY-MM-DD"),
          startTime,
        }),
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
      });

      const order = await response.json();

      if (!response.ok) {
        toast.error(order.message);
        setIsSlotAvailable(false);
        setLoadingPayment(false);
        return;
      }

      var options = {
        key: razokey,
        amount: order.amount,
        name: name,
        description: "Test Transaction",
        image: photo,
        order_id: order.id,
        handler: async function (response) {
          try {
            const validateRes = await fetch(
              `${BASE_URL}/users/paymentverification`,
              {
                method: "POST",
                body: JSON.stringify(response),
                headers: {
                  Authorization: `Bearer ${getToken()}`,
                  "Content-Type": "application/json",
                },
              }
            );

            if (validateRes.ok) {
              toast.success("Payment Success");
              navigate("/users/profile/me");
            }

            if (!validateRes.ok) {
              const { message } = await validateRes.json();
              toast.error(message, { autoClose: false });
              setIsSlotAvailable(false);
            }
          } catch (error) {
            console.error("Error verifying payment:", error);
            toast.error("Could not confirm your booking. Please contact us", {
              autoClose: false,
            });
          } finally {
            setLoadingPayment(false);
          }
        },
        modal: {
          ondismiss: () => setLoadingPayment(false),
        },
        prefill: {
          name: "medcare",
          email: "medcare@example.com",
          contact: "90000",
        },
        notes: {
          address: "Razorpay Corporate Office",
        },
        theme: {
          color: "#3399cc",
        },
      };

      var rzp1 = new window.Razorpay(options);
      rzp1.on("payment.failed", function (response) {
        alert(response.error.code);
      });
      rzp1.open();
      e.preventDefault();
    } catch (error) {
      console.error("Error processing payment:", error);
      toast.error("Could not start the payment. Please try again");
      setLoadingPayment(false);
    }
  };

  // A changed date or time has to be checked again
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setStartTime(null);
    setIsSlotAvailable(false);
  };
  const handleStartTimeChange = (time) => {
    setStartTime(time);
    setIsSlotAvailable(false);
  };

  const handleCheckAvailability = async () => {
    setLoadingCheckAvailability(true);
    try {
      if (!selectedDate || !startTime) {
        toast.error("Please select both date and start time.");
        return;
      }

      const formattedDate = moment(selectedDate).format("YYYY-MM-DD");
      const response = await axios.post(
        `${BASE_URL}/users/available-slots`,
        {
          doctorId: doctorDetails._id,
          startTime: startTime,
          date: formattedDate,
        },
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.message === "Available slots found") {
        setIsSlotAvailable(true);
        toast.success("Slots available");
      } else {
        setIsSlotAvailable(false);
        toast.error("No available slots");
      }
    } catch (error) {
      console.error("Error checking availability:", error);
      setIsSlotAvailable(false);
      toast.error(
        error.response?.status === 401
          ? "Please log in to book an appointment"
          : error.response?.data?.message || "Error checking availability"
      );
    } finally {
      setLoadingCheckAvailability(false);
    }
  };

  const workingHours = getWorkingHours(timeSlots);
  const startTimes = selectedDate ? getStartTimes(timeSlots, selectedDate) : [];

  return (
    <div>
      <div className="shadow-panelShadow p-5 lg:p-6 rounded-md">
        <div className="flex items-center justify-between gap-4">
          <p className="text-textColor font-semibold">Ticket Price</p>
          <span className="text-[16px] leading-7 lg:text-[22px] lg:leading-8 text-headingColor font-bold">
            {ticketPrice ? `₹${ticketPrice}` : "Not set"}
          </span>
        </div>

        <div className="mt-5">
          <p className="font-semibold text-headingColor">Working hours</p>
          {workingHours.length === 0 && (
            <p className="mt-2 text-[15px] text-textColor">
              This doctor has not added any working hours yet.
            </p>
          )}
          <ul className="mt-2">
            {workingHours.map((slot) => (
              <li
                key={`${slot.day}-${slot.start}`}
                className="flex flex-wrap items-center justify-between gap-x-4 py-1 text-[15px] leading-6 text-textColor"
              >
                <span className="font-semibold capitalize">{slot.day}</span>
                <span>{formatHours(slot)}</span>
              </li>
            ))}
          </ul>
        </div>

        {workingHours.length > 0 && (
          <>
            <div className="mt-5">
              <label
                htmlFor="appointmentDate"
                className="block font-semibold text-headingColor"
              >
                Select a date
              </label>
              <DatePicker
                id="appointmentDate"
                wrapperClassName="w-full"
                className="mt-2 w-full rounded-md border border-solid border-[#0066ff34] px-4 py-3 text-[16px] leading-6 text-headingColor placeholder:text-textColor focus:outline-none focus:border-primaryColor"
                dateFormat="dd/MM/yyyy"
                placeholderText="DD/MM/YYYY"
                autoComplete="off"
                selected={selectedDate}
                onChange={handleDateSelect}
                minDate={new Date()}
                filterDate={(date) => isWorkingDay(timeSlots, date)}
              />
            </div>

            <div className="mt-5">
              <p
                id="startTimeLabel"
                className="font-semibold text-headingColor"
              >
                Select a time
              </p>
              {!selectedDate && (
                <p className="mt-2 text-[15px] leading-6 text-textColor">
                  Choose a date to see the times.
                </p>
              )}
              {selectedDate && startTimes.length === 0 && (
                <p className="mt-2 text-[15px] leading-6 text-textColor">
                  No times left on this date. Please choose another date.
                </p>
              )}
              {startTimes.length > 0 && (
                <div
                  role="group"
                  aria-labelledby="startTimeLabel"
                  className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-2 max-h-[240px] overflow-y-auto p-[2px]"
                >
                  {startTimes.map((time) => (
                    <button
                      key={time}
                      type="button"
                      aria-pressed={startTime === time}
                      onClick={() => handleStartTimeChange(time)}
                      className={`rounded-md border border-solid py-[10px] text-[14px] leading-5 font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-primaryColor ${
                        startTime === time
                          ? "border-primaryColor bg-primaryColor text-white"
                          : "border-[#0066ff34] text-headingColor hover:border-primaryColor hover:text-primaryColor"
                      }`}
                    >
                      {formatTime(time)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isSlotAvailable ? (
              <button
                type="button"
                className="btn mt-6 w-full px-4 rounded-md"
                onClick={paymentHandler}
                disabled={loadingPayment}
              >
                {loadingPayment ? (
                  <HashLoader color="#fff" loading={true} size={20} />
                ) : (
                  "Book Appointment"
                )}
              </button>
            ) : (
              <button
                type="button"
                className="btn mt-6 w-full px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleCheckAvailability}
                disabled={!startTime || loadingCheckAvailability}
              >
                {loadingCheckAvailability ? (
                  <HashLoader color="#fff" loading={true} size={20} />
                ) : (
                  "Check Availability"
                )}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SidePanel;

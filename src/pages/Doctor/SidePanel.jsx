import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Loading from "../../componets/Loader/Loading";
import { BASE_URL, getToken } from "../../config";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import TimePicker from "react-time-picker";
import "react-time-picker/dist/TimePicker.css";
import moment from "moment";
import { HashLoader } from "react-spinners";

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

  return (
    <div className="p">
      <div className="shadow-panelShadow p-4 rounded-md text-center">
        <p className="text__para mt-0 font-semibold">Ticket Price</p>
        <span className="text-[14px] leading-6 lg:text-[18px] lg:leading-7 text-headingColor font-bold">
          {ticketPrice} INR
        </span>

        <div className="mt-4">
          <p className="text-para mt-2 font-semibold text-headingColor">
            Available Time Slots:
          </p>
          <div className="mx-auto w-56">
            {timeSlots.map((slot, index) => (
              <p key={index} className="mb-2">
                {slot.day} - {slot.startTime} to {slot.endTime}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-para mt-2 font-semibold text-headingColor">
            Select Appointment Date:
          </p>

          <div className="mx-auto w-56">
            <DatePicker
              className="border p-2 rounded-md w-full"
              format="DD-MM-YYYY"
              selected={selectedDate}
              onChange={handleDateSelect}
              minDate={new Date()}
            />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-para mt-2 font-semibold text-headingColor">
            Enter Appointment Start Time:
          </p>
          <div className="mx-auto w-56">
            <TimePicker
              className="border p-2 rounded-md w-full"
              format="HH:mm"
              onChange={handleStartTimeChange}
              value={startTime}
            />
          </div>
        </div>
        <button
          className="btn mt-4 px-4 rounded-md bg-gray-500 text-white hover:bg-orange-600 focus:outline-none focus:ring focus:border-blue-300"
          onClick={handleCheckAvailability}
          disabled={loadingCheckAvailability}
        >
          {loadingCheckAvailability ? (
            <HashLoader color="#fff" loading={true} size={20} />
          ) : (
            "Check Availability"
          )}
        </button>
        {isSlotAvailable && (
          <button
            className="btn mt-4 px-4 rounded-md"
            onClick={paymentHandler}
            disabled={loadingPayment}
          >
            {loadingPayment ? (
              <HashLoader color="#fff" loading={true} size={20} />
            ) : (
              "Book Appointment"
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default SidePanel;

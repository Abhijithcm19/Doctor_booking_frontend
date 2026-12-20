import moment from "moment";

// Same length as APPOINTMENT_MINUTES in the backend
const APPOINTMENT_MINUTES = 30;

const toMinutes = (time) => moment.duration(time).asMinutes();
const toTime = (minutes) => moment.utc(minutes * 60000).format("HH:mm");

export const formatTime = (time) => moment(time, "HH:mm").format("h:mm A");

// The doctor's hours as { day, start, end } in minutes, Monday first,
// with overlapping hours on the same day joined together
export const getWorkingHours = (timeSlots = []) => {
  const dayNumber = (day) => moment(day, "dddd").isoWeekday();
  const hours = timeSlots
    .filter((slot) => slot.day && slot.startTime && slot.endTime)
    .map((slot) => ({
      day: slot.day.toLowerCase(),
      start: toMinutes(slot.startTime),
      end: toMinutes(slot.endTime),
    }))
    .sort(
      (a, b) => dayNumber(a.day) - dayNumber(b.day) || a.start - b.start
    );

  return hours.reduce((joined, slot) => {
    const last = joined[joined.length - 1];
    if (last && last.day === slot.day && slot.start < last.end) {
      last.end = Math.max(last.end, slot.end);
    } else {
      joined.push({ ...slot });
    }
    return joined;
  }, []);
};

export const formatHours = ({ start, end }) =>
  `${formatTime(toTime(start))} – ${formatTime(toTime(end))}`;

const weekdayOf = (date) => moment(date).format("dddd").toLowerCase();

export const isWorkingDay = (timeSlots, date) =>
  getWorkingHours(timeSlots).some((slot) => slot.day === weekdayOf(date));

// Start times ("HH:mm") a patient can choose on this date
export const getStartTimes = (timeSlots = [], date) => {
  const day = weekdayOf(date);
  const isoDate = moment(date).format("YYYY-MM-DD");
  const times = new Set();

  timeSlots
    .filter((slot) => slot.day?.toLowerCase() === day)
    .forEach((slot) => {
      const start = toMinutes(slot.startTime);
      const last = toMinutes(slot.endTime) - APPOINTMENT_MINUTES;
      // Offer round times (4:00, 4:30) unless the hours are too short for one
      const rounded =
        Math.ceil(start / APPOINTMENT_MINUTES) * APPOINTMENT_MINUTES;
      const first = rounded <= last ? rounded : start;

      for (let t = first; t <= last; t += APPOINTMENT_MINUTES) {
        times.add(toTime(t));
      }
    });

  // Clinic hours are in Indian time, wherever the patient's browser is
  return [...times]
    .sort()
    .filter((time) => new Date(`${isoDate}T${time}:00+05:30`) > new Date());
};

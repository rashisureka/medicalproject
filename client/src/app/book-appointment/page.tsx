"use client";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import styles from "./book-appointment.module.css";

const doctors = [
  { name: "Dr. A. Kulkarni", spec: "Interventional Cardiology", rating: 4.8, exp: "18 yrs", fee: "₹800" },
  { name: "Dr. R. Mehta", spec: "Cardiac Surgery", rating: 4.7, exp: "15 yrs", fee: "₹700" },
  { name: "Dr. S. Iyer", spec: "Cardiac Surgery", rating: 4.6, exp: "12 yrs", fee: "₹600" },
];

const rooms = [
  { name: "General Ward", price: "₹2,000/day", icon: "bed", feature: "Shared facility" },
  { name: "Semi-Private", price: "₹4,500/day", icon: "single_bed", feature: "2-bed room" },
  { name: "Private Suite", price: "₹8,000/day", icon: "king_bed", feature: "Private room" },
  { name: "Deluxe Suite", price: "₹12,000/day", icon: "villa", feature: "Premium amenities" },
];

const timeSlots = [
  { time: "9:00 AM", period: "Morning", available: true },
  { time: "10:30 AM", period: "Morning", available: true },
  { time: "12:00 PM", period: "Afternoon", available: false },
  { time: "2:00 PM", period: "Afternoon", available: true },
  { time: "3:30 PM", period: "Afternoon", available: true },
  { time: "5:00 PM", period: "Evening", available: true },
];

export default function BookAppointment() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  // Calendar helpers
  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());

  const daysInMonth = useMemo(() => new Date(calYear, calMonth + 1, 0).getDate(), [calMonth, calYear]);
  const firstDayOfWeek = useMemo(() => new Date(calYear, calMonth, 1).getDay(), [calMonth, calYear]);
  const monthName = new Date(calYear, calMonth).toLocaleString("en-IN", { month: "long", year: "numeric" });

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); }
    else setCalMonth(calMonth - 1);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); }
    else setCalMonth(calMonth + 1);
  };

  const isDateDisabled = (day: number) => {
    const d = new Date(calYear, calMonth, day);
    return d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };
  const isToday = (day: number) => day === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear();

  const canProceed = () => {
    if (step === 0) return selectedDate !== null;
    if (step === 1) return selectedTime !== null;
    if (step === 2) return selectedDoctor !== null;
    if (step === 3) return selectedRoom !== null;
    return false;
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      // Navigate to booking summary with all data
      const params = new URLSearchParams({
        hospital: "Apollo Nagpur",
        procedure: "Coronary Angioplasty",
        date: `${selectedDate} ${monthName}`,
        time: selectedTime || "",
        doctor: doctors[selectedDoctor || 0]?.name || "",
        room: selectedRoom || "",
        doctorFee: doctors[selectedDoctor || 0]?.fee || "",
      });
      router.push(`/booking-summary?${params.toString()}`);
    }
  };

  const stepLabels = ["Date", "Time", "Doctor", "Room"];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={() => step > 0 ? setStep(step - 1) : router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <span style={{ fontSize: "0.9375rem", color: "var(--primary)", fontWeight: 600 }}>Book Appointment</span>
        <div style={{ width: 40 }}></div>
      </div>

      {/* Step Indicator */}
      <div className={styles.stepIndicator}>
        {stepLabels.map((label, i) => (
          <div key={label} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div className={`${styles.stepDot} ${i === step ? styles.stepDotActive : ""} ${i < step ? styles.stepDotDone : ""}`} />
              <span style={{ fontSize: "0.5625rem", fontWeight: 700, color: i <= step ? "var(--primary)" : "var(--text-hint)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
            </div>
            {i < 3 && <div className={`${styles.stepLine} ${i < step ? styles.stepLineDone : ""}`} style={{ margin: "0 6px", marginBottom: 14 }} />}
          </div>
        ))}
      </div>

      <div className={styles.body}>
        {/* Step 0: Date Selection */}
        {step === 0 && (
          <div>
            <h2 className={styles.sectionTitle}>Select a date</h2>
            <p className={styles.sectionSub}>Choose your preferred appointment date</p>

            <div className={styles.monthNav}>
              <button className={styles.monthBtn} onClick={prevMonth}><span className="material-icons-outlined" style={{ fontSize: 18 }}>chevron_left</span></button>
              <span className={styles.monthLabel}>{monthName}</span>
              <button className={styles.monthBtn} onClick={nextMonth}><span className="material-icons-outlined" style={{ fontSize: 18 }}>chevron_right</span></button>
            </div>

            <div className={styles.calendarGrid}>
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <div key={`label-${i}`} className={styles.calDayLabel}>{d}</div>
              ))}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const disabled = isDateDisabled(day);
                const selected = selectedDate === day && calMonth === today.getMonth();
                return (
                  <button
                    key={day}
                    className={`${styles.calDay} ${selected ? styles.calDaySelected : ""} ${disabled ? styles.calDayDisabled : ""} ${isToday(day) ? styles.calDayToday : ""}`}
                    onClick={() => !disabled && setSelectedDate(day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 1: Time Selection */}
        {step === 1 && (
          <div>
            <h2 className={styles.sectionTitle}>Pick a time</h2>
            <p className={styles.sectionSub}>{selectedDate} {monthName} · Available slots</p>

            <div className={styles.timeGrid}>
              {timeSlots.map((slot) => (
                <button
                  key={slot.time}
                  className={`${styles.timeSlot} ${selectedTime === slot.time ? styles.timeSlotSelected : ""} ${!slot.available ? styles.timeSlotDisabled : ""}`}
                  onClick={() => slot.available && setSelectedTime(slot.time)}
                >
                  <div className={styles.timeLabel}>{slot.time}</div>
                  <div className={styles.timePeriod}>{slot.period}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Doctor Selection */}
        {step === 2 && (
          <div>
            <h2 className={styles.sectionTitle}>Choose your doctor</h2>
            <p className={styles.sectionSub}>Apollo Nagpur · Cardiology department</p>

            <div className={styles.doctorGrid}>
              {doctors.map((doc, idx) => (
                <button key={doc.name} className={`${styles.doctorCard} ${selectedDoctor === idx ? styles.doctorCardSelected : ""}`} onClick={() => setSelectedDoctor(idx)}>
                  <div className={styles.doctorAvatar}>
                    <span className="material-icons" style={{ fontSize: 24, color: "#fff" }}>person</span>
                  </div>
                  <div className={styles.doctorInfo}>
                    <div className={styles.doctorName}>{doc.name}</div>
                    <div className={styles.doctorSpec}>{doc.spec}</div>
                    <div className={styles.doctorMeta}>
                      <span style={{ fontSize: "0.6875rem", display: "flex", alignItems: "center", gap: 2 }}>
                        <span className="material-icons" style={{ fontSize: 12, color: "var(--warning)" }}>star</span>{doc.rating}
                      </span>
                      <span style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>{doc.exp}</span>
                      <span style={{ fontSize: "0.6875rem", color: "var(--primary)", fontWeight: 700 }}>{doc.fee}</span>
                    </div>
                  </div>
                  {selectedDoctor === idx && <span className="material-icons" style={{ color: "var(--primary)" }}>check_circle</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Room Type */}
        {step === 3 && (
          <div>
            <h2 className={styles.sectionTitle}>Select room type</h2>
            <p className={styles.sectionSub}>For your hospital stay (est. 3-5 days)</p>

            <div className={styles.roomGrid}>
              {rooms.map((room) => (
                <button key={room.name} className={`${styles.roomCard} ${selectedRoom === room.name ? styles.roomCardSelected : ""}`} onClick={() => setSelectedRoom(room.name)}>
                  <span className={`material-icons ${styles.roomIcon}`}>{room.icon}</span>
                  <div className={styles.roomName}>{room.name}</div>
                  <div className={styles.roomPrice}>{room.price}</div>
                  <div className={styles.roomFeature}>{room.feature}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        {step > 0 && (
          <button className="btn-secondary" onClick={() => setStep(step - 1)} style={{ flex: 1, justifyContent: "center" }}>Back</button>
        )}
        <button className="btn-primary" onClick={handleNext} disabled={!canProceed()} style={{ flex: 2, justifyContent: "center" }}>
          {step === 3 ? "Review Booking →" : "Continue →"}
        </button>
      </div>
    </div>
  );
}

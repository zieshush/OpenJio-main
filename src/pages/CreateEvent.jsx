import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/CreateEvent.css";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { db, auth } from "../firebase";

const sportLocations = {
  Football: ["Science Field", "Kent Ridge Sports Field", "NUS Stadium"],
  Basketball: ["UTown Sports Hall (UTSH)", "University Sports Centre (USC)"],
  Volleyball: ["UTown Sports Hall (UTSH)", "University Sports Centre (USC)"],
  Badminton: ["UTown Sports Hall (UTSH)", "University Sports Centre (USC)"],
  Tennis: ["USC Tennis Courts"],
  "Table Tennis": ["UTown Sports Hall (UTSH)", "University Sports Centre (USC)"],
  Swimming: ["USC Swimming Pool"],
  Running: ["University Town Green", "Kent Ridge Sports Field", "NUS Stadium"],
  Gym: ["UTown Gym", "USC Gym"],
};

function CreateEvent() {
  const navigate = useNavigate();

  const [eventName, setEventName] = useState("");
  const [sport, setSport] = useState("");
  const [customSport, setCustomSport] = useState("");
  const [location, setLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [playersNeeded, setPlayersNeeded] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalSport = sport === "Other" ? customSport : sport;
    const finalLocation = location === "Other" ? customLocation : location;

    if (startTime >= endTime) {
      alert("End time must be later than the start time.");
      return;
    }

    try {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        alert("You must be logged in to create an event.");
        return;
      }

      // Fetch creator's name
      const userRef = doc(db, "users", currentUser.uid);
      const userSnap = await getDoc(userRef);

      const creatorName = userSnap.exists()
        ? userSnap.data().name
        : currentUser.email;

      await addDoc(collection(db, "events"), {
        eventName,
        sport: finalSport,
        location: finalLocation,
        date,
        startTime,
        endTime,
        playersNeeded: Number(playersNeeded),
        description,

        creatorId: currentUser.uid,
        creatorEmail: currentUser.email,
        creatorName,

        joinedUsers: [],

        // Used for chronological sorting
        eventDateTime: new Date(`${date}T${startTime}`),

        createdAt: serverTimestamp(),
      });

      alert("🎉🎉 Event created successfully!!! 🎉🎉");
      navigate("/dashboard");
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Failed to create event.");
    }
  };

  return (
    <div className="create-event">
      <div className="create-event-card">
        <h1>🎉 Create Event</h1>

        <p className="subtitle">
          Organise a sports session and invite fellow NUS students to join!
        </p>

        <form onSubmit={handleSubmit}>
          <label>📝 Event Name</label>
          <input
            type="text"
            placeholder="e.g. Friday Night Volleyball"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            required
          />

          <label>Sport</label>

          <select
            value={sport}
            onChange={(e) => {
              setSport(e.target.value);
              setLocation("");
              setCustomLocation("");
            }}
            required
          >
            <option value="">Select Sport</option>

            {Object.keys(sportLocations).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}

            <option value="Other">Other</option>
          </select>

          {sport === "Other" && (
            <>
              <label>Specify Sport</label>

              <input
                type="text"
                placeholder="Enter sport"
                value={customSport}
                onChange={(e) => setCustomSport(e.target.value)}
                required
              />
            </>
          )}

          <label>📍 Location</label>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={!sport}
            required
          >
            <option value="">
              {sport ? "Select Location" : "Select a sport first"}
            </option>

            {sport !== "Other" &&
              sportLocations[sport]?.map((place) => (
                <option key={place} value={place}>
                  {place}
                </option>
              ))}

            <option value="Other">Other</option>
          </select>

          {location === "Other" && (
            <>
              <label>📍 Specify Location</label>

              <input
                type="text"
                placeholder="Enter location"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                required
              />
            </>
          )}

          <div className="datetime-row">
            <div>
              <label>📅 Date</label>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label>🕒 Start Time</label>

              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div>
              <label>🕔 End Time</label>

              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <label>👥 Players needed (Excluding host)</label>

          <input
            type="number"
            min="1"
            max="100"
            placeholder="e.g. 8"
            value={playersNeeded}
            onChange={(e) => setPlayersNeeded(e.target.value)}
            required
          />

          <label>📝 Description (Optional)</label>

          <textarea
            rows="4"
            placeholder="Casual game! Beginners are welcome. Bring your own water bottle."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="button-group">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-btn"
            >
              Create Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateEvent;
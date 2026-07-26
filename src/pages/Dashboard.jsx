import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [events, setEvents] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [sportFilter, setSportFilter] = useState([]);
  const [locationFilter, setLocationFilter] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const currentUser = auth.currentUser;

      if (!currentUser) return;

      // Fetch current user's name
      const userRef = doc(db, "users", currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        setName(userSnap.data().name);
      }

      // Fetch all events
      const snapshot = await getDocs(collection(db, "events"));

      const eventList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Sort upcoming events first
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      eventList.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);

        const aUpcoming = dateA >= today;
        const bUpcoming = dateB >= today;

        if (aUpcoming && !bUpcoming) return -1;
        if (!aUpcoming && bUpcoming) return 1;

        return dateA - dateB;
      });

      setEvents(eventList);
    };

    fetchData();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const handleJoinEvent = async (eventId) => {
    const currentUser = auth.currentUser;

    if (!currentUser) return;

    const event = events.find((e) => e.id === eventId);

    if (!event) return;

    const alreadyJoined =
      event.joinedUsers?.includes(currentUser.uid);

    const eventRef = doc(db, "events", eventId);

    try {
      if (alreadyJoined) {
        // Leave event
        await updateDoc(eventRef, {
          joinedUsers: arrayRemove(currentUser.uid),
        });

        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  joinedUsers: e.joinedUsers.filter(
                    (uid) => uid !== currentUser.uid
                  ),
                }
              : e
          )
        );
      } else {
        // Event full
        if (
          (event.joinedUsers?.length || 0) >=
          event.playersNeeded
        ) {
          return;
        }

        // Join event
        await updateDoc(eventRef, {
          joinedUsers: arrayUnion(currentUser.uid),
        });

        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  joinedUsers: [
                    ...(e.joinedUsers || []),
                    currentUser.uid,
                  ],
                }
              : e
          )
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const filteredEvents = events.filter((event) => {

    const joined = event.joinedUsers?.length || 0;

    // Search
    if (
      searchTerm &&
      !event.eventName.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !event.sport.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !(event.description || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    ) {
      return false;
    }

    // Sport
    if (
      sportFilter.length > 0 &&
      !sportFilter.includes(event.sport)
    ) {
      return false;
    }


    // Location
    if (
      sportFilter.length > 0 &&
      !sportFilter.includes(event.sport)
    ) {
      return false;
    }


    // From Date
    if (fromDate && event.date < fromDate) {
      return false;
    }

    // To Date
    if (toDate && event.date > toDate) {
      return false;
    }

    // Spots Left
    if (availableOnly && joined >= event.playersNeeded) {
      return false;
    }

    return true;
  });

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <img src="/logo.png" alt="Logo" className="logo" />
        <h1>OpenJio</h1>
      </header>

      <div className="dashboard-content">
        <h2>Welcome Back, {name}! 👋</h2>

        <div className="dashboard-grid">
          <div
            className="card"
            onClick={() => navigate("/create-event")}
          >
            <h3>➕ Create Event</h3>
            <p>Organise a sports session.</p>
          </div>

          <div
            className="card"
            onClick={() => navigate("/my-profile")}
          >
            <h3>👤 My Profile</h3>
            <p>Manage your account.</p>
          </div>

          <div
            className="card"
            onClick={() => navigate("/my-events")}
          >
            <h3>📅 My Events</h3>
            <p>View events you've created or joined.</p>
          </div>
        </div>

        <div className="filter-container">

          <h3>🔍 Find Events</h3>

          <input
            className="search-input"
            placeholder="Search event, sport or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="filter-section">

            <label className="filter-title"> Sports</label>

            <div className="checkbox-grid">
              {[
                "Football",
                "Basketball",
                "Volleyball",
                "Badminton",
                "Tennis",
                "Running",
                "Swimming",
                "Gym",
                "Other",
              ].map((sport) => (
                <label key={sport} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={sportFilter.includes(sport)}
                    onChange={() => {
                      if (sportFilter.includes(sport)) {
                        setSportFilter(
                          sportFilter.filter((s) => s !== sport)
                        );
                      } else {
                        setSportFilter([...sportFilter, sport]);
                      }
                    }}
                  />
                  {sport}
                </label>
              ))}
            </div>

            <label className="filter-title" style={{ marginTop: "25px" }}>
              📍 Locations
            </label>

            <div className="checkbox-grid">
              {[
                "UTown Sports Hall (UTSH)",
                "University Sports Centre (USC)",
                "Science Field",
                "Kent Ridge Sports Field",
                "NUS Stadium",
                "USC Tennis Courts",
                "USC Swimming Pool",
                "UTown Gym",
                "USC Gym",
                "Other",
              ].map((location) => (
                <label key={location} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={locationFilter.includes(location)}
                    onChange={() => {
                      if (locationFilter.includes(location)) {
                        setLocationFilter(
                          locationFilter.filter((l) => l !== location)
                        );
                      } else {
                        setLocationFilter([...locationFilter, location]);
                      }
                    }}
                  />
                  {location}
                </label>
              ))}
            </div>

          </div>

          <div className="filter-row">
            <div className="filter-item">
              <label>From</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div className="filter-item">
              <label>To</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>

          <label className="checkbox">

            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
            />

            Only show events with spots left

          </label>

          <button
            className="reset-btn"
            onClick={() => {
              setSearchTerm("");
              setSportFilter("");
              setLocationFilter("");
              setFromDate("");
              setToDate("");
              setAvailableOnly(false);
            }}
          >
            Reset Filters
          </button>

        </div>
        <h2 className="events-heading">🔥 Available Events</h2>

        {events.length === 0 ? (
          <p className="no-events">
            No events yet. Be the first to create one!
          </p>
        ) : (
          <div className="events-container">
            {filteredEvents.map((event) => {
              const joined = event.joinedUsers?.length || 0;
              const spotsLeft = event.playersNeeded - joined;

              return (
                <div key={event.id} className="event-card">
                  <h3>{event.eventName}</h3>

                  <p>
                    👤 <strong>Hosted by:</strong>{" "}
                    <span
                      className="hosted-by-link"
                      onClick={() => navigate(`/profile/${event.creatorId}`)}
                    >
                      {event.creatorName || "Unknown"}
                    </span>
                  </p>

                  <p>
                    <strong>Sport:</strong> {event.sport}
                  </p>

                  <p>
                    📍 <strong>Location:</strong> {event.location}
                  </p>

                  <p>
                    📅 <strong>Date:</strong> {event.date}
                  </p>

                  <p>
                    🕒 <strong>Time:</strong>{" "}
                    {event.startTime} - {event.endTime}
                  </p>

                  <p>
                    👥 <strong>Participants:</strong>{" "}
                    {joined} / {event.playersNeeded}
                  </p>

                  <p>
                    ✅ <strong>Spots Left:</strong>{" "}
                    {spotsLeft > 0 ? spotsLeft : 0}
                  </p>

                  {event.description && (
                    <p className="description">
                      📝 {event.description}
                    </p>
                  )}

                  <button
                    className={
                      event.creatorId === auth.currentUser?.uid
                        ? "host-btn"
                        : (event.joinedUsers?.length || 0) >= event.playersNeeded &&
                          !event.joinedUsers?.includes(auth.currentUser?.uid)
                        ? "full-btn"
                        : event.joinedUsers?.includes(auth.currentUser?.uid)
                        ? "joined-btn"
                        : "join-btn"
                    }
                    disabled={
                      event.creatorId === auth.currentUser?.uid ||
                      (
                        (event.joinedUsers?.length || 0) >= event.playersNeeded &&
                        !event.joinedUsers?.includes(auth.currentUser?.uid)
                      )
                    }
                    onClick={() => handleJoinEvent(event.id)}
                  >
                    {event.creatorId === auth.currentUser?.uid
                      ? "👑 You're Hosting"
                      : (event.joinedUsers?.length || 0) >= event.playersNeeded &&
                        !event.joinedUsers?.includes(auth.currentUser?.uid)
                      ? "🚫 Event Full"
                      : event.joinedUsers?.includes(auth.currentUser?.uid)
                      ? "✅ Joined (Click to Leave)"
                      : "Join Event"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <button className="logout-btn" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
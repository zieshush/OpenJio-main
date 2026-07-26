import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  arrayRemove,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "../styles/MyEvents.css";

function MyEvents() {
  const navigate = useNavigate();

  const [hostedEvents, setHostedEvents] = useState([]);
  const [joinedEvents, setJoinedEvents] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) return;

    const snapshot = await getDocs(collection(db, "events"));

    const allEvents = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Sort by date then start time
    allEvents.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.startTime}`);
      const dateB = new Date(`${b.date}T${b.startTime}`);
      return dateA - dateB;
    });

    setHostedEvents(
      allEvents.filter(
        (event) => event.creatorId === currentUser.uid
      )
    );

    setJoinedEvents(
      allEvents.filter(
        (event) =>
          event.creatorId !== currentUser.uid &&
          event.joinedUsers?.includes(currentUser.uid)
      )
    );
  };

  const handleCancelEvent = async (eventId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to cancel this event?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "events", eventId));

      setHostedEvents((prev) =>
        prev.filter((event) => event.id !== eventId)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to cancel event.");
    }
  };

  const handleLeaveEvent = async (eventId) => {
    const currentUser = auth.currentUser;

    try {
      await updateDoc(doc(db, "events", eventId), {
        joinedUsers: arrayRemove(currentUser.uid),
      });

      setJoinedEvents((prev) =>
        prev.filter((event) => event.id !== eventId)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to leave event.");
    }
  };

  return (
    <div className="my-events">
      <div className="my-events-container">

        <button
          className="back-btn"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <h1>📅 My Events</h1>

        {/* Hosted Events */}

        <section>

          <h2>🏆 Events I'm Hosting</h2>

          {hostedEvents.length === 0 ? (
            <p>You aren't hosting any events.</p>
          ) : (
            <div className="events-grid">
              {hostedEvents.map((event) => (
                <div
                  className="event-card"
                  key={event.id}
                >
                  <h3>{event.eventName}</h3>

                  <p> <strong>Sport:</strong> {event.sport}</p>

                  <p>📍 <strong>Location:</strong> {event.location}</p>

                  <p>📅 <strong>Date:</strong> {event.date}</p>

                  <p>
                    🕒 <strong>Time:</strong> {event.startTime} - {event.endTime}
                  </p>

                  <p>
                    👥 <strong>Participants:</strong>{" "}
                    {event.joinedUsers?.length || 0} / {event.playersNeeded}
                  </p>

                  {event.description && (
                    <p className="description">
                      📝 {event.description}
                    </p>
                  )}

                  <button
                    className="cancel-btn"
                    onClick={() => handleCancelEvent(event.id)}
                  >
                    ❌ Cancel Event
                  </button>
                </div>
              ))}
            </div>
          )}

        </section>

        {/* Joined Events */}

        <section>

          <h2>🙋 Events I've Joined</h2>

          {joinedEvents.length === 0 ? (
            <p>You haven't joined any events.</p>
          ) : (
            <div className="events-grid">
              {joinedEvents.map((event) => (
                <div
                  className="event-card"
                  key={event.id}
                >
                  <h3>{event.eventName}</h3>

                  <p>
                    👤 <strong>Hosted by:</strong>{" "}
                    <span
                      className="hosted-by-link"
                      onClick={() => navigate(`/profile/${event.creatorId}`)}
                    >
                      {event.creatorName}
                    </span>
                  </p>

                  <p> <strong>Sport:</strong> {event.sport}</p>

                  <p>📍 <strong>Location:</strong> {event.location}</p>

                  <p>📅 <strong>Date:</strong> {event.date}</p>

                  <p>
                    🕒 <strong>Time:</strong> {event.startTime} - {event.endTime}
                  </p>

                  <p>
                    👥 <strong>Participants:</strong>{" "}
                    {event.joinedUsers?.length || 0} / {event.playersNeeded}
                  </p>

                  {event.description && (
                    <p className="description">
                      📝 {event.description}
                    </p>
                  )}

                  <button
                    className="leave-btn"
                    onClick={() => handleLeaveEvent(event.id)}
                  >
                    🚪 Leave Event
                  </button>
                </div>
              ))}
            </div>
          )}

        </section>

      </div>
    </div>
  );
}

export default MyEvents;
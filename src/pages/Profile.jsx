import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import VouchButton from "../components/VouchButton";
import "../styles/Profile.css";
import { getVouchLabel } from "../utils/vouchLabels";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { updateDoc } from "firebase/firestore";
import { storage } from "../firebase";

function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const currentUser = auth.currentUser;
  const profileUserId = userId || currentUser?.uid;
  const isOwnProfile = profileUserId === currentUser?.uid;

  const [profile, setProfile] = useState(null);
  const [hostedEvents, setHostedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vouchCount, setVouchCount] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image must be under 5MB.");
    return;
  }

  setUploading(true);

  try {
    const fileRef = ref(storage, `profilePictures/${currentUser.uid}`);
    await uploadBytes(fileRef, file);
    const url = await getDownloadURL(fileRef);

    await updateDoc(doc(db, "users", currentUser.uid), {
      photoURL: url,
    });

    setProfile((prev) => ({ ...prev, photoURL: url }));
  } catch (err) {
    console.error(err);
    alert("Failed to upload photo.");
  } finally {
    setUploading(false);
  }
};
useEffect(() => {
  if (profile) setVouchCount(profile.endorsementCount || 0);
}, [profile]);
  const { label, vouchesToNext } = getVouchLabel(vouchCount);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!profileUserId) return;

      const userRef = doc(db, "users", profileUserId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        setProfile({ id: userSnap.id, ...userSnap.data() });
      }

      const eventsQuery = query(
        collection(db, "events"),
        where("creatorId", "==", profileUserId)
      );
      const eventsSnap = await getDocs(eventsQuery);
      setHostedEvents(eventsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      setLoading(false);
    };

    fetchProfile();
  }, [profileUserId]);

  if (loading) return <p>Loading...</p>;
  if (!profile) return <p>User not found.</p>;

  return (
    <div className="profile-page">
      <button className="profile-back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

    <div className="profile-header">
    <div className="avatar-wrapper">
        <img
        src={profile.photoURL || "/default-avatar.png"}
        alt={profile.name}
        className="profile-avatar"
        />

        {isOwnProfile && (
        <label className="avatar-edit-btn">
            {uploading ? "..." : "✏️"}
            <input
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            hidden
            />
        </label>
        )}
    </div>

    <h1>{profile.name}</h1>
        {isOwnProfile && <p className="you-badge">This is you</p>}

        <p className="vouch-label">🏅 {label}</p>

        <p className="vouch-count">🤝 {vouchCount} Vouches</p>

        {isOwnProfile && vouchesToNext !== null && (
        <p className="vouch-progress">
            Obtain {vouchesToNext} more vouch{vouchesToNext === 1 ? "" : "es"} to reach the next label.
        </p>
        )}

        {!isOwnProfile && currentUser && (
        <VouchButton
            currentUserId={currentUser.uid}
            targetUserId={profileUserId}
            onToggle={(delta) => setVouchCount((prev) => Math.max(prev + delta, 0))}
        />
        )}
        </div>

      <h2>Events Hosted</h2>
      {hostedEvents.length === 0 ? (
        <p>No events hosted yet.</p>
      ) : (
        <div className="events-container">
          {hostedEvents.map((event) => (
            <div key={event.id} className="event-card">
              <h3>{event.eventName}</h3>
              <p><strong>Sport:</strong> {event.sport}</p>
              <p>📍 <strong>Location:</strong> {event.location}</p>
              <p>📅 <strong>Date:</strong> {event.date}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Profile;
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import "../styles/Auth.css";

const SPORTS = [
  "Football",
  "Basketball",
  "Badminton",
  "Tennis",
  "Volleyball",
  "Swimming",
];

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sports, setSports] = useState([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleSport = (sport) => {
    setSports((prev) =>
      prev.includes(sport)
        ? prev.filter((s) => s !== sport)
        : [...prev, sport]
    );
  };

  const handleSignup = async () => {
    setError("");

    if (!name || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (sports.length === 0) {
      setError("Please select at least one sport.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await setDoc(doc(db, "users", result.user.uid), {
        name,
        email,
        sports,
        createdAt: new Date(),
      });

      alert("Account created successfully!");
      navigate("/");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("Email already registered.");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak.");
      } else {
        setError("Signup failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <img src="/logo.png" alt="Logo" className="logo" />

      <h1>Sign Up</h1>

      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password (min 6 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <p className="sports-title">Select your sports:</p>

      <div className="sports-container">
        {SPORTS.map((sport) => (
          <button
            type="button"
            key={sport}
            className={sports.includes(sport) ? "sport-active" : "sport-btn"}
            onClick={() => toggleSport(sport)}
          >
            {sport}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <button onClick={handleSignup}>
        {loading ? "Creating Account..." : "Sign Up"}
      </button>

      <p>
        Already have an account?{" "}
        <span
          className="link"
          onClick={() => navigate("/")}
        >
          Log In
        </span>
      </p>
    </div>
  );
}

export default Signup;
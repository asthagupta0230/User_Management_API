import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/login", { replace: true });
        } else {
          setError("Unable to load your profile. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

 
const handleLogout = async () => {
  try {
    await api.post("/auth/logout");
    navigate("/login");
  } catch (error) {
    console.error("Logout error:", error.response?.data || error.message);
    alert("Logout failed. Please check the backend server.");
  }
};



  if (loading) {
    return <div className="dashboard-container">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="dashboard-container">
        {error || "Redirecting to login..."}
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user.name}! 👋</h1>
            <p>You have successfully logged in.</p>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="profile-section">
          <h2>Your Profile</h2>

          <div className="profile-item">
            <span>Name</span>
            <strong>{user.name}</strong>
          </div>

          <div className="profile-item">
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>
        </div>

        {error && <p className="form-message">{error}</p>}
      </div>
    </div>
  );
}

export default Dashboard;


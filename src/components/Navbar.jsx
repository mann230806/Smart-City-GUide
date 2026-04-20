import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="navbar">

      <div className="brand">
        <img src="/logo.png" alt="Smart City Logo" />
        <h2>Smart City</h2>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/navigation">Map</Link>
        <Link to="/emergency" style={{ color: "#d32f2f", fontWeight: "bold" }}>Emergency</Link>
        {!token ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="btn">Sign Up</Link>
          </>
        ) : (
          <button onClick={handleLogout} className="btn" style={{ background: 'red', color: 'white', border: 'none', padding: '10px 15px', cursor: 'pointer', borderRadius: '5px' }}>
            Logout
          </button>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
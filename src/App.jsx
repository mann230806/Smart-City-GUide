import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Explore from "./pages/Explore";
import CityDashboard from "./pages/CityDashboard";
import MapNavigation from "./pages/MapNavigation";
import Emergency from "./pages/Emergency";

// Simple Protected Route example if needed
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Navbar />

      <Routes>
        {/* You can wrap <Home /> or other routes in <ProtectedRoute> if you want to restrict them */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/explore/:category" element={<Explore />} />
        <Route path="/city/:cityName" element={<CityDashboard />} />
        <Route path="/navigation" element={<MapNavigation />} />
        <Route path="/emergency" element={<Emergency />} />
      </Routes>
    </Router>
  );
}

export default App;
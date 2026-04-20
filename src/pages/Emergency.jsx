import React from 'react';
import { useNavigate } from 'react-router-dom';

function Emergency() {
  const navigate = useNavigate();

  const emergencyContacts = [
    {
      category: "Police",
      icon: "🚓",
      color: "#e3f2fd",
      items: [
        { name: "National Police Helpline", number: "100", desc: "For any emergency involving crime or immediate danger." },
        { name: "Women's Helpline", number: "1091", desc: "Dedicated helpline for women in distress." },
        { name: "Cyber Crime", number: "1930", desc: "Report cyber fraud or online harassment." }
      ]
    },
    {
      category: "Medical & Hospitals",
      icon: "🚑",
      color: "#ffebee",
      items: [
        { name: "Ambulance", number: "102", desc: "For medical emergencies and dispatch." },
        { name: "National Emergency Number", number: "112", desc: "Integrated emergency services (Police, Fire, Medical)." },
        { name: "Blood Bank Helpline", number: "104", desc: "For blood requests and health queries." }
      ]
    },
    {
      category: "Fire & Safety",
      icon: "🚒",
      color: "#fff3e0",
      items: [
        { name: "Fire Brigade", number: "101", desc: "Report fires, building collapses, and rescues." },
        { name: "Disaster Management", number: "108", desc: "For natural disasters and large-scale emergencies." }
      ]
    },
    {
      category: "Specialized Helplines",
      icon: "📞",
      color: "#f3e5f5",
      items: [
        { name: "Child Helpline", number: "1098", desc: "For children in need of care and protection." },
        { name: "Senior Citizen Helpline", number: "14567", desc: "Support and assistance for elderly individuals." },
        { name: "Tourist Helpline", number: "1363", desc: "Assistance for tourists, available in multiple languages." }
      ]
    }
  ];

  return (
    <div style={{ paddingBottom: "50px", background: "#fafafa", minHeight: "100vh" }}>
      {/* HEADER */}
      <div style={{
        height: "400px",
        background: `linear-gradient(rgba(200, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url('https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&q=80&w=1600')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "white", textAlign: "center", flexDirection: "column",
        boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
      }}>
        <h1 style={{ fontSize: "4rem", letterSpacing: "2px", margin: "0", textShadow: "0 5px 15px rgba(0,0,0,0.5)" }}>
          Emergency & Help
        </h1>
        <p style={{ fontSize: "1.3rem", marginTop: "15px", fontWeight: "300", maxWidth: "600px", lineHeight: "1.5" }}>
          One-tap access to hospitals, police stations, fire services, and citizen helplines for immediate assistance anywhere in India.
        </p>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}>
        
        {/* Navigation Action */}
        <div style={{
          marginTop: "-30px", marginBottom: "50px", display: "flex", justifyContent: "space-between",
          alignItems: "center", background: "rgba(255, 255, 255, 0.9)", backdropFilter: "blur(10px)",
          padding: "20px 40px", borderRadius: "15px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
        }}>
          <h3 style={{ margin: 0, color: "#d32f2f", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{fontSize: "1.5rem"}}>⚠️</span> Stay Calm, Help is at Hand
          </h3>
          <button onClick={() => navigate(-1)} className="main-btn" style={{ margin: 0, background: "#333", border: "none" }}>&larr; Go Back</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "30px", paddingBottom: "40px" }}>
          {emergencyContacts.map((section, idx) => (
            <div key={idx} style={{ 
              background: "#fff", 
              borderRadius: "20px", 
              overflow: "hidden",
              boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
              border: `1px solid ${section.color}`,
              transition: "transform 0.3s ease"
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
            onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              <div style={{ 
                background: section.color, 
                padding: "20px", 
                display: "flex", 
                alignItems: "center", 
                gap: "15px" 
              }}>
                <span style={{ fontSize: "2.5rem" }}>{section.icon}</span>
                <h2 style={{ margin: 0, fontSize: "1.5rem", color: "#333" }}>{section.category}</h2>
              </div>
              
              <div style={{ padding: "0" }}>
                {section.items.map((item, itemIdx) => (
                  <div key={itemIdx} style={{ 
                    padding: "25px", 
                    borderBottom: itemIdx !== section.items.length - 1 ? "1px solid #f0f0f0" : "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h4 style={{ margin: 0, fontSize: "1.2rem", color: "#222" }}>{item.name}</h4>
                      <a href={`tel:${item.number}`} style={{ 
                        background: "#d32f2f", 
                        color: "white", 
                        padding: "10px 20px", 
                        borderRadius: "50px", 
                        textDecoration: "none",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        boxShadow: "0 4px 10px rgba(211, 47, 47, 0.3)",
                        transition: "all 0.2s ease"
                      }}
                      onMouseOver={(e) => e.currentTarget.style.background = "#b71c1c"}
                      onMouseOut={(e) => e.currentTarget.style.background = "#d32f2f"}
                      >
                        📞 <span style={{fontSize: "1.1rem"}}>{item.number}</span>
                      </a>
                    </div>
                    <p style={{ margin: 0, color: "#666", fontSize: "1rem", lineHeight: "1.5" }}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ 
          background: "#e8f5e9", 
          padding: "30px", 
          borderRadius: "20px", 
          textAlign: "center",
          border: "1px solid #c8e6c9"
        }}>
          <h3 style={{ margin: "0 0 10px 0", color: "#2e7d32", fontSize: "1.3rem" }}>Quick Tip</h3>
          <p style={{ margin: 0, color: "#388e3c", fontSize: "1.1rem" }}>
            The National Emergency Number <strong>112</strong> is accessible across all states in India. You can call this number from a locked mobile phone or even without a SIM card in some cases.
          </p>
        </div>

      </div>
    </div>
  );
}

export default Emergency;

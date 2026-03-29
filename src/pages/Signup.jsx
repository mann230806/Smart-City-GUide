

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Signup() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        try {
            const res = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                setMessage('Registration successful! Redirecting to login...');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setIsError(true);
                setMessage(data.message || 'Error occurred');
            }
        } catch (err) {
            setIsError(true);
            setMessage('Failed to connect to server');
        }
    };

    return (
        <div className="signup-page">
            <div className="signup-box">
                <h1>Create Account</h1>
                {message && <p style={{ color: isError ? 'red' : 'green', marginBottom: '10px' }}>{message}</p>}
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input type="text" name="name" placeholder="Enter Name" required value={formData.name} onChange={handleChange} />
                    <input type="email" name="email" placeholder="Enter Email" required value={formData.email} onChange={handleChange} />
                    <input type="password" name="password" placeholder="Enter Password" required value={formData.password} onChange={handleChange} />

                    <button type="submit" className="main-btn">Sign Up</button>
                </form>
            </div>
        </div>
    );
}

export default Signup;
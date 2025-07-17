import React, { useState } from 'react';
import axios from 'axios';
import './AuthForm.css';
import { FaGoogle, FaEnvelope, FaLock } from 'react-icons/fa';

const AuthForm = ({ setUser, setCredits, setIsLoggedIn }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isSignup, setIsSignup] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const endpoint = isSignup ? '/user/signup' : '/user/login';
            const res = await axios.post(`http://localhost:8001${endpoint}`, { username, password });
            setUser(username);
            setCredits(res.data.credits);
            setIsLoggedIn(true);
        } catch (err) {
            setError(err.response?.data?.detail || 'Authentication failed');
        }
    };

    return (
        <div className="auth-form-modal">
            <form onSubmit={handleSubmit} className="auth-form auth-form-modern">
                <div className="auth-logo">handlers <span className="auth-platform">Platform</span></div>
                <div className="auth-desc">Only login via username and password is supported.</div>
                <div className="auth-input-group">
                    <FaEnvelope className="auth-icon" />
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                        className="auth-input"
                    />
                </div>
                <div className="auth-input-group">
                    <FaLock className="auth-icon" />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        className="auth-input"
                    />
                </div>
                <button type="submit" className="auth-btn-modern">{isSignup ? 'Sign Up' : 'Log in'}</button>
                <div className="auth-links">
                    <span className="auth-link" style={{ float: 'left' }}>Forgot password?</span>
                    <span className="auth-link" style={{ float: 'right', cursor: 'pointer' }} onClick={() => setIsSignup(s => !s)}>
                        {isSignup ? 'Log in' : 'Sign up'}
                    </span>
                </div>
                <div className="auth-or"><span>OR</span></div>
                <button type="button" className="auth-btn-google" disabled>
                    <FaGoogle style={{ marginRight: 8 }} /> Log in with Google
                </button>
                {error && <div className="auth-error">{error}</div>}
            </form>
        </div>
    );
};

export default AuthForm;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
    const [form, setForm] = useState({ email: '', password: '', companySlug: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password || !form.companySlug) {
            toast.error('All fields are required');
            return;
        }
        setLoading(true);
        try {
            await login(form);
            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-bg">
                <div className="auth-bg-shape shape-1" />
                <div className="auth-bg-shape shape-2" />
                <div className="auth-bg-shape shape-3" />
            </div>
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-logo">
                            <svg viewBox="0 0 40 40" fill="none">
                                <rect width="40" height="40" rx="10" fill="url(#authGrad)" />
                                <path d="M10 20L17.5 27.5L30 12.5" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                                <defs>
                                    <linearGradient id="authGrad" x1="0" y1="0" x2="40" y2="40">
                                        <stop stopColor="#6366f1" />
                                        <stop offset="1" stopColor="#8b5cf6" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <span>CRM<span className="accent">Pro</span></span>
                        </div>
                        <h1>Welcome back</h1>
                        <p>Sign in to your CRM dashboard</p>
                    </div>
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="companySlug">Company ID</label>
                            <input
                                id="companySlug"
                                type="text"
                                placeholder="e.g. acme-corporation"
                                value={form.companySlug}
                                onChange={(e) => setForm({ ...form, companySlug: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="you@company.com"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? <span className="btn-spinner" /> : 'Sign In'}
                        </button>
                    </form>
                    <div className="auth-footer">
                        <p>Don't have an account? <Link to="/register">Register your company</Link></p>
                    </div>
                    <div className="demo-credentials">
                        <p className="demo-title">Demo Credentials</p>
                        <div className="demo-item">
                            <span>Company:</span> <code>acme-corporation</code>
                        </div>
                        <div className="demo-item">
                            <span>Admin:</span> <code>admin@acme.com</code> / <code>password123</code>
                        </div>
                        <div className="demo-item">
                            <span>Manager:</span> <code>sarah@acme.com</code> / <code>password123</code>
                        </div>
                        <div className="demo-item">
                            <span>Sales:</span> <code>mike@acme.com</code> / <code>password123</code>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;

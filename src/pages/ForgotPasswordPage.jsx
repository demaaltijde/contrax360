// src/pages/ForgotPasswordPage.jsx
import React, { useState } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';

const ForgotPasswordPage = ({ navigate }) => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');
        try {
            const response = await fetch('http://localhost:5005/api/authentication/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();
            setMessage(data.message); // Show the success/info message from the backend
        } catch (error) {
            setMessage("An error occurred. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <div className="text-center">
                    <Mail size={48} className="mx-auto text-sky-600" />
                    <h1 className="text-3xl font-bold text-gray-900 mt-4">Forgot Password</h1>
                    <p className="text-gray-600">Enter your email and we'll send you a reset link.</p>
                </div>
                
                {message ? (
                    <div className="text-center p-4 bg-green-100 text-green-800 rounded-lg">
                        <p>{message}</p>
                    </div>
                ) : (
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label className="text-sm font-bold text-gray-700 block">Email Address</label>
                            <input type="email" required className="w-full px-4 py-2 mt-2 border rounded-lg" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <div>
                            <button type="submit" disabled={isLoading} className="w-full py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg disabled:bg-sky-300">
                                {isLoading ? 'Sending...' : 'Reset Password'}
                            </button>
                        </div>
                    </form>
                )}
                 <div className="text-center">
                    <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="text-sm text-sky-600 hover:underline flex items-center justify-center">
                        <ArrowLeft size={16} className="mr-1"/> Back to Login
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
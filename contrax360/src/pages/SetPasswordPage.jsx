// src/components/pages/SetPasswordPage.jsx
import React, { useState, useEffect } from 'react';
import { Shield, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';

const PasswordRequirement = ({ meets, text }) => (
    <li className={`flex items-center text-sm ${meets ? 'text-green-600' : 'text-gray-500'}`}>
        {meets ? <CheckCircle className="mr-2" size={16} /> : <XCircle className="mr-2" size={16} />}
        {text}
    </li>
);

const SetPasswordPage = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setUserId(params.get('userId'));
        setToken(params.get('token'));
    }, []);

    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        specialChar: /[^A-Za-z0-9]/.test(password),
    };
    const allRequirementsMet = Object.values(requirements).every(Boolean);
    const passwordsMatch = password && password === confirmPassword;

    const canSubmit = allRequirementsMet && passwordsMatch;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!canSubmit) return;
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch('http://localhost:5005/api/authentication/set-initial-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, token, password })
            });
            const data = await response.json();
            if (response.ok) {
                setSuccess('Your password has been set! You can now log in.');
            } else {
                setError(data.message || 'An error occurred.');
            }
        } catch (err) {
            setError('An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <div className="text-center">
                    <Shield size={48} className="mx-auto text-sky-600" />
                    <h1 className="text-3xl font-bold text-gray-900 mt-4">Set Your Password</h1>
                    <p className="text-gray-600">Welcome to Contrax360! Create a secure password to get started.</p>
                </div>
                
                {success ? (
                    <div className="text-center p-4 bg-green-100 text-green-700 rounded-lg">
                        <p>{success}</p>
                        {/* Optionally, add a link to the login page */}
                        <a href="/" className="font-bold mt-2 inline-block">Go to Login</a>
                    </div>
                ) : (
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="relative">
                            <label className="text-sm font-bold text-gray-700 block mb-1">Password</label>
                            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded-md" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-gray-500">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        <div className="relative">
                            <label className="text-sm font-bold text-gray-700 block mb-1">Confirm Password</label>
                            <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full p-2 border rounded-md" />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-9 text-gray-500">
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        
                        <ul className="space-y-1 pt-2">
                            <PasswordRequirement meets={requirements.length} text="At least 8 characters" />
                            <PasswordRequirement meets={requirements.uppercase} text="Contains an uppercase letter" />
                            <PasswordRequirement meets={requirements.lowercase} text="Contains a lowercase letter" />
                            <PasswordRequirement meets={requirements.number} text="Contains a number" />
                            <PasswordRequirement meets={requirements.specialChar} text="Contains a special character (!@#$%...)" />
                        </ul>

                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                        
                        <button type="submit" disabled={!canSubmit || isLoading} className="w-full py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg disabled:bg-sky-300">
                            {isLoading ? 'Registering...' : 'Register and Set Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default SetPasswordPage;

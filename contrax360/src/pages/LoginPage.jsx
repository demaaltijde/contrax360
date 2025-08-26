// import React, { useState } from 'react';
// import { Shield } from 'lucide-react';

// const LoginPage = ({ onLoginSuccess }) => {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [isLoading, setIsLoading] = useState(false);

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setIsLoading(true);
//     setError('');

//     try {
//       const response = await fetch('http://localhost:5005/api/authentication/login', { // Adjust port if your backend runs elsewhere
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ username, password }),
//       });

//       if (response.ok) {
//         const data = await response.json();
//         console.log(data.roles);
//         onLoginSuccess(data.token, data.roles);
//       } else {
//         const errorData = await response.text();
//         setError(errorData || 'Login failed. Please check your credentials.');
//       }
//     } catch (err) {
//       setError('An error occurred. Please try again later.');
//       console.error(err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-slate-100">
//       <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
//         <div className="text-center">
//           <Shield size={48} className="mx-auto text-sky-600" />
//           <h1 className="text-3xl font-bold text-gray-900 mt-4">Contrax360</h1>
//           <p className="text-gray-600">Please sign in to continue</p>
//         </div>
//         <form className="space-y-6" onSubmit={handleLogin}>
//           <div>
//             <label
//               htmlFor="username"
//               className="text-sm font-bold text-gray-700 block"
//             >
//               Username
//             </label>
//             <input
//               id="username"
//               name="username"
//               type="text"
//               required
//               className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//             />
//           </div>
//           <div>
//             <label
//               htmlFor="password"
//               className="text-sm font-bold text-gray-700 block"
//             >
//               Password
//             </label>
//             <input
//               id="password"
//               name="password"
//               type="password"
//               required
//               className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//             />
//           </div>
//           {error && <p className="text-sm text-red-500 text-center">{error}</p>}
//           <div>
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg disabled:bg-sky-300"
//             >
//               {isLoading ? 'Signing In...' : 'Sign In'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;
///////////////////////////////////////////////////////////////////////////////
// import React, { useState } from 'react';
// import { Shield } from 'lucide-react';


// const LoginPage = ({ onLoginSuccess }) => {
//     const [username, setUsername] = useState('');
//     const [password, setPassword] = useState('');
//     const [error, setError] = useState('');
//     const [isLoading, setIsLoading] = useState(false);

//     const handleLogin = async (e) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setError('');
//         try {
//             const response = await fetch('http://localhost:5005/api/authentication/login', {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ username, password }),
//             });
//             if (response.ok) {
//                 const data = await response.json();
//                 onLoginSuccess(data);
//             } else {
//                 setError('Login failed. Please check your credentials.');
//             }
//         } catch (err) {
//             setError('An error occurred. Please try again later.');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     return (
//         <div className="flex items-center justify-center min-h-screen bg-slate-100">
//             <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
//                 <div className="text-center">
//                     <Shield size={48} className="mx-auto text-sky-600" />
//                     <h1 className="text-3xl font-bold text-gray-900 mt-4">Contrax360</h1>
//                     <p className="text-gray-600">Please sign in to continue</p>
//                 </div>
//                 <form className="space-y-6" onSubmit={handleLogin}>
//                     <div>
//                         <label className="text-sm font-bold text-gray-700 block">Username</label>
//                         <input type="text" required className="w-full px-4 py-2 mt-2 border rounded-lg focus:ring-sky-500 focus:border-sky-500" value={username} onChange={(e) => setUsername(e.target.value)} />
//                     </div>
//                     <div>
//                         <label className="text-sm font-bold text-gray-700 block">Password</label>
//                         <input type="password" required className="w-full px-4 py-2 mt-2 border rounded-lg focus:ring-sky-500 focus:border-sky-500" value={password} onChange={(e) => setPassword(e.target.value)} />
//                     </div>
//                     {error && <p className="text-sm text-red-500 text-center">{error}</p>}
//                     <div>
//                         <button type="submit" disabled={isLoading} className="w-full py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg disabled:bg-sky-300">
//                             {isLoading ? 'Signing In...' : 'Sign In'}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };


// export default LoginPage;
///////////////////////////////////////////////////////////////////////////////

// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { Shield, ArrowLeft } from 'lucide-react';

const LoginPage = ({ onLoginSuccess, navigate }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:5005/api/authentication/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            if (response.ok) {
                const data = await response.json();
                onLoginSuccess(data);
            } else {
                setError('Login failed. Please check your credentials.');
            }
        } catch (err) {
            setError('An error occurred. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <div className="text-center">
                    <Shield size={48} className="mx-auto text-sky-600" />
                    <h1 className="text-3xl font-bold text-gray-900 mt-4">Contrax360</h1>
                    <p className="text-gray-600">Please sign in to continue</p>
                </div>
                <form className="space-y-6" onSubmit={handleLogin}>
                    <div>
                        <label className="text-sm font-bold text-gray-700 block">Username</label>
                        <input type="text" required className="w-full px-4 py-2 mt-2 border rounded-lg" value={username} onChange={(e) => setUsername(e.target.value)} />
                    </div>
                    <div>
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-bold text-gray-700 block">Password</label>
                            <a href="/forgot-password" onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }} className="text-sm text-sky-600 hover:underline">
                                Forgot Password?
                            </a>
                        </div>
                        <input type="password" required className="w-full px-4 py-2 mt-1 border rounded-lg" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                    <div>
                        <button type="submit" disabled={isLoading} className="w-full py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg disabled:bg-sky-300">
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
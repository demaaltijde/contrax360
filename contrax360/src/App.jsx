// src/App.jsx

import React, { useState, useEffect, useContext, createContext } from 'react';
import { 
    Shield, Eye, EyeOff, CheckCircle, XCircle, UserPlus, Send, Users, 
    Trash2, ShieldCheck, ChevronDown, Search, Bell, Plus, LogOut, Building, 
    Briefcase, ClipboardCheck, FileCheck, ArrowLeft, ArrowUp, ArrowDown, Edit, 
    Save, PlusCircle, Filter as FilterIcon, Download, Settings, HardDrive, Layers, File as FileIcon, Upload, ArrowRight, BookCopy
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:5005';

// Import all pages from their separate files
import LoginPage from './pages/LoginPage';
import SetPasswordPage from './pages/SetPasswordPage';
import AdminPage from './pages/AdminPage';
import CompaniesPage from './pages/CompaniesPage';
import SubcontractorsPage from './pages/SubcontractorsPage';
import AuditProcessesPage from './pages/AuditProcessesPage';
import CreateAuditProcessPage from './pages/CreateAuditProcessPage';
import EditAuditSheetPage from './pages/EditAuditSheetPage';
import AuditsPage from './pages/AuditsPage';
import CreateAuditPage  from './pages/CreateAuditPage';
import ManageAuditPage from './pages/ManageAuditPage';
import ContributorDashboardPage from './pages/ContributorDashboardPage';
import ContributorAuditProcessPage from './pages/ContributorAuditProcessPage';
import ContributorFileUploadPage from './pages/ContributorFileUploadPage';
import ContributorSampleUploadPage from './pages/ContributorSampleUploadPage';
import DefaultAuditProcessPage from './pages/DefaultAuditProcessPage';
import CreateDefaultAuditProcessPage from './pages/CreateDefaultAuditProcessPage';
import EditDefaultAuditProcessPage from './pages/EditDefaultAuditProcessPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import FilesPage from './pages/FilesPage';

import PageLayout from './components/layout/PageLayout';
const DashboardPage = ({ user, onLogout }) => <PageLayout title="Dashboard" user={user} onLogout={onLogout}><div className="p-6">Dashboard Page</div></PageLayout>;


// =================================================================================
// ALERT MODAL SYSTEM (Context, Provider, Hook, Component)
// =================================================================================
const AlertContext = createContext();

const AlertModal = ({ isOpen, onClose, title, message }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[9999]">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
                <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{message}</p>
                <div className="mt-6 flex justify-end">
                    <button 
                        onClick={onClose} 
                        className="px-6 py-2 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
};

const AlertProvider = ({ children }) => {
    const [alertState, setAlertState] = useState({ isOpen: false, title: '', message: '' });

    const showAlert = (title, message) => {
        setAlertState({ isOpen: true, title, message });
    };

    const hideAlert = () => {
        setAlertState({ isOpen: false, title: '', message: '' });
    };

    return (
        <AlertContext.Provider value={{ showAlert }}>
            {children}
            <AlertModal 
                isOpen={alertState.isOpen} 
                onClose={hideAlert} 
                title={alertState.title} 
                message={alertState.message} 
            />
        </AlertContext.Provider>
    );
};

// FIX: Export the useAlert hook so other components can import it
export const useAlert = () => {
    return useContext(AlertContext);
};

// test1
// =================================================================================
// ROUTER & MAIN APP
// =================================================================================
function App() {
    const [authToken, setAuthToken] = useState(() => localStorage.getItem('authToken'));
    const [userRole, setUserRole] = useState(() => localStorage.getItem('userRole') || '');
    const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
    const [isLoading, setIsLoading] = useState(true);
    const [path, setPath] = useState(window.location.pathname);

    useEffect(() => {
        const onLocationChange = () => setPath(window.location.pathname);
        window.addEventListener('popstate', onLocationChange);
        setIsLoading(false);
        return () => window.removeEventListener('popstate', onLocationChange);
    }, []);

    const navigate = (to) => {
        window.history.pushState({}, '', to);
        setPath(to.split('?')[0]);
    };

    const handleLoginSuccess = ({ token, role, user }) => {
        localStorage.setItem('authToken', token);
        localStorage.setItem('userRole', role || '');
        localStorage.setItem('currentUser', JSON.stringify(user || null));
        
        setAuthToken(token);
        setUserRole(role || '');
        setCurrentUser(user || null);
    };

    const handleLogout = () => {
        localStorage.clear();
        setAuthToken(null);
        setUserRole('');
        setCurrentUser(null);
        navigate('/');
    };
    
    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
    }

    // --- Router Logic ---
    let pageComponent;
    const currentPath = path.split('?')[0];

    if (currentPath === '/set-password') {
        pageComponent = <SetPasswordPage />;
    } else if (currentPath === '/forgot-password') {
        pageComponent = <ForgotPasswordPage navigate={navigate} />;
    } else if (currentPath === '/reset-password') {
        pageComponent = <ResetPasswordPage navigate={navigate} />;
    } else if (!authToken) {
        pageComponent = <LoginPage onLoginSuccess={handleLoginSuccess} navigate={navigate} />;
    } else {
        const rolesArray = Array.isArray(userRole) ? userRole : [userRole]; // Handle both for safety
        
        if (rolesArray.includes('Admin')) {
            if (currentPath.startsWith('/audits/manage/')) { pageComponent = <ManageAuditPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            } else if (currentPath.startsWith('/audit-processes/sheet/edit/')) { pageComponent = <EditAuditSheetPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            } else if (currentPath.startsWith('/audit-processes/create')) { pageComponent = <CreateAuditProcessPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            } else if (currentPath.startsWith('/audits/create')) { pageComponent = <CreateAuditPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            } else if (currentPath.startsWith('/default-audit-processes/create')) { pageComponent = <CreateDefaultAuditProcessPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            } else if (currentPath.startsWith('/default-audit-processes/edit/')) { pageComponent = <EditDefaultAuditProcessPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            } else {
                switch (currentPath) {
                    case '/companies': pageComponent = <CompaniesPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                    case '/subcontractors': pageComponent = <SubcontractorsPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                    case '/audit-processes': pageComponent = <AuditProcessesPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                    case '/default-audit-processes': pageComponent = <DefaultAuditProcessPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                    case '/files': pageComponent = <FilesPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                    case '/audits': pageComponent = <AuditsPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                    case '/': 
                    default: 
                        pageComponent = <AdminPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />; break;
                }
            }
        } else if (rolesArray.includes('Contributor')) {
            if (currentPath.startsWith('/audits/manage/')) {
                const pathSegments = currentPath.split('/');
                const subPath = pathSegments[4] || 'data';

                if (subPath === 'data') {
                    pageComponent = <ContributorFileUploadPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                } 
                // else if (subPath === 'files') {
                //     pageComponent = <ContributorFileUploadPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                // } 
                else if (subPath === 'samples') {
                    pageComponent = <ContributorSampleUploadPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                } else {
                    pageComponent = <ContributorDashboardPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                }
                
                // if (subPath === 'data') {
                //     pageComponent = <ContributorAuditProcessPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                // } else if (subPath === 'files') {
                //     pageComponent = <ContributorFileUploadPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                // } else if (subPath === 'samples') {
                //     pageComponent = <ContributorSampleUploadPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                // } else {
                //     pageComponent = <ContributorDashboardPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
                // }
            } else {
                pageComponent = <ContributorDashboardPage user={currentUser} onLogout={handleLogout} navigate={navigate} userRole={userRole} />;
            }
        } else if (rolesArray.includes('Reader')) {
            pageComponent = <DashboardPage user={currentUser} onLogout={handleLogout} userRole={userRole} />;
        } else {
            pageComponent = ( 
                <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                    <h1 className="text-2xl font-bold text-red-600">Authentication Error</h1>
                    <p className="text-gray-700 mt-2">Your account is logged in, but no valid role was found.</p>
                    <p className="text-gray-500 text-sm mt-1">This can happen if state is not updated correctly after login.</p>
                    <button onClick={handleLogout} className="mt-6 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Logout and try again</button>
                </div> 
            );
        }
    }
    return pageComponent;
}

// The final exported App is wrapped in the AlertProvider
const AppWrapper = () => (
    <AlertProvider>
        <App />
    </AlertProvider>
);

export default AppWrapper;
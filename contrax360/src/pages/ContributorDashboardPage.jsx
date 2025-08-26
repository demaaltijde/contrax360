
// src/pages/ContributorDashboardPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { HardDrive, LogOut, Bell, CheckCircle } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const API_BASE_URL = 'http://localhost:5005';

const AuditProgressBar = ({ total, completed }) => {
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const isComplete = percentage === 100;

    return (
        <div className="mt-3">
            <div className="flex justify-between items-center mb-1 text-xs text-gray-500">
                <span>Progress</span>
                <span className={`font-semibold ${isComplete ? 'text-green-600' : ''}`}>{percentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                    className={`${isComplete ? 'bg-green-500' : 'bg-sky-600'} h-2.5 rounded-full transition-all duration-500`} 
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
            <div className="text-right text-xs text-gray-500 mt-1">
                {completed} of {total} items completed
            </div>
        </div>
    );
};

// =================================================================================
// Main Page Component
// =================================================================================
const ContributorDashboardPage = ({ user, onLogout, navigate, userRole, allAuditsComplete }) => {
    const [myAudits, setMyAudits] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        const fetchMyAudits = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/api/contributor/my-data`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.ok) {
                    setMyAudits(await response.json());
                } else if (response.status === 401) {
                    onLogout();
                }
            } catch (error) { 
                console.error("Failed to fetch contributor data:", error);
            } finally { 
                setIsLoading(false); 
            }
        };
        fetchMyAudits();
    }, [authToken, onLogout]);

    return (
        <PageLayout title="My Audits" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate} allAuditsComplete={allAuditsComplete}>
            <div className="p-6 space-y-4">
                 <h1 className="text-2xl font-bold">Please select an audit to begin:</h1>
                 {isLoading ? <p>Loading your assigned audits...</p> : myAudits.length > 0 ? myAudits.map(audit => (
                     <button 
                        key={audit.id} 
                        onClick={() => navigate(`/audits/manage/${audit.id}/data`)} 
                        className="block w-full max-w-2xl text-left p-4 bg-white rounded-lg shadow hover:bg-gray-50 transition-colors cursor-pointer"
                     >
                         <div className="font-semibold text-lg text-gray-800">{audit.subcontractor} / {audit.mine}</div>
                         <div className="text-sm text-gray-600">{audit.year} - <span className={`font-medium ${audit.status === 'In Progress' ? 'text-yellow-600' : 'text-green-600'}`}>{audit.status}</span></div>
                         <AuditProgressBar total={audit.totalItems} completed={audit.completedItems} />
                     </button>
                 )) : <p>You have no audits assigned to you.</p>}
            </div>
        </PageLayout>
    );
};

export default ContributorDashboardPage;

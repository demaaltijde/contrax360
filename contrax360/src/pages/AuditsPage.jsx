// src/pages/AuditsPage.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PlusCircle, FileCheck, Settings, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck, BookCopy, CheckCircle, Loader2, Download } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const API_BASE_URL = 'http://localhost:5005';


// =================================================================================
// Audits Page
// =================================================================================

const TimeInProgress = ({ startDate }) => {
    const [time, setTime] = useState('');

    useEffect(() => {
        const calculateTime = () => {
            const start = new Date(startDate);
            const now = new Date();
            const diff = now - start;

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / 1000 / 60) % 60);

            setTime(`${days}d ${hours}h ${minutes}m`);
        };

        calculateTime();
        const interval = setInterval(calculateTime, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [startDate]);

    return <span>{time}</span>;
};


// --- Main Page Component ---
const AuditsPage = ({ user, onLogout, userRole, navigate }) => {
    const [audits, setAudits] = useState([]);
    const [uploadStatuses, setUploadStatuses] = useState({});
    const [statusesLoading, setStatusesLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('All');
    const [isLoading, setIsLoading] = useState(true);
    const authToken = localStorage.getItem('authToken');

    const fetchAudits = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/audits`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setAudits(await response.json());
            else if (response.status === 401) onLogout();
        } catch (error) { console.error("Failed to fetch audits:", error); }
        finally { setIsLoading(false); }
    }, [authToken, onLogout]);

    useEffect(() => { fetchAudits(); }, [fetchAudits]);

    useEffect(() => {
        if (audits.length > 0) {
            setStatusesLoading(true);
            const fetchStatuses = async () => {
                const statuses = {};
                for (const audit of audits) {
                    try {
                        const response = await fetch(`${API_BASE_URL}/api/audits/${audit.id}/upload-status`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                        if (response.ok) {
                            const data = await response.json();
                            statuses[audit.id] = data.hasUploads;
                        }
                    } catch (error) {
                        console.error(`Failed to fetch status for audit ${audit.id}`, error);
                        statuses[audit.id] = false;
                    }
                }
                setUploadStatuses(statuses);
                setStatusesLoading(false);
            };
            fetchStatuses();
        } else {
            setStatusesLoading(false);
        }
    }, [audits, authToken]);

    const filteredAudits = useMemo(() => {
        if (filterStatus === 'All') return audits;
        return audits.filter(audit => audit.status === filterStatus);
    }, [audits, filterStatus]);

    return (
        <PageLayout title="Audits" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Manage Audits</h1>
                    <button onClick={() => navigate('/audits/create')} className="flex items-center bg-sky-600 text-white px-4 py-2 rounded-lg text-sm"><PlusCircle size={18} className="mr-2" />Create New Audit</button>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="mb-4">
                        <label className="mr-2 font-medium">Filter by status:</label>
                        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="p-2 border rounded-md bg-white">
                            <option>All</option><option>In Progress</option><option>Finished</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subcontractor</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time in Progress</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Files</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr><td colSpan="6" className="text-center p-4">Loading Audits...</td></tr>
                                ) : filteredAudits.map(audit => (
                                    <tr key={audit.id}>
                                        <td className="px-6 py-4">{audit.subcontractor}</td>
                                        <td className="px-6 py-4">{`${audit.company} / ${audit.mine} / ${audit.year}`}</td>
                                        <td className="px-6 py-4"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${audit.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>{audit.status}</span></td>
                                        <td className="px-6 py-4">{audit.status === 'In Progress' ? <TimeInProgress startDate={audit.createdAt} /> : '-'}</td>
                                        <td className="px-6 py-4">
                                            {statusesLoading ? <Loader2 className="animate-spin" size={16}/> : 
                                                uploadStatuses[audit.id] ? 
                                                <span className="flex items-center text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full"><CheckCircle size={14} className="mr-1"/> Uploaded</span> : 
                                                <span className="text-xs text-gray-500">None</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4"><button onClick={() => navigate(`/audits/manage/${audit.id}`)} className="text-sky-600 hover:text-sky-900 flex items-center"><Settings size={16} className="mr-1"/> Manage</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </PageLayout>
    );
};

export default AuditsPage;

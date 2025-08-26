// src/pages/CreateAuditPage.jsx
import React, { useState, useEffect, useCallback, useContext, createContext } from 'react';
import { Plus, Trash2, ArrowLeft, LogOut, Bell, Users, Building, Briefcase, ClipboardCheck, FileCheck, BookCopy } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';
const API_BASE_URL = 'http://localhost:5005';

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

    const showAlert = useCallback((title, message) => {
        setAlertState({ isOpen: true, title, message });
    }, []);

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

const useAlert = () => {
    return useContext(AlertContext);
};



// --- Main Page Component ---
const CreateAuditPageContent = ({ user, onLogout, userRole, navigate }) => {
    const [subcontractors, setSubcontractors] = useState([]);
    const [subcontractorYears, setSubcontractorYears] = useState([]);
    const [availableProcesses, setAvailableProcesses] = useState([]);
    const [availableFiles, setAvailableFiles] = useState([]);
    
    const [selectedSub, setSelectedSub] = useState('');
    const [selectedSubYear, setSelectedSubYear] = useState('');
    
    const [selectedProcessIds, setSelectedProcessIds] = useState([]);
    const [selectedFileIds, setSelectedFileIds] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const authToken = localStorage.getItem('authToken');
    const { showAlert } = useAlert();

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [subsRes, filesRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/subcontractors`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                    fetch(`${API_BASE_URL}/api/files`, { headers: { 'Authorization': `Bearer ${authToken}` } })
                ]);
                if (subsRes.ok) setSubcontractors(await subsRes.json());
                if (filesRes.ok) setAvailableFiles(await filesRes.json());
            } catch (error) { console.error("Failed to fetch initial data", error); }
        };
        fetchInitialData();
    }, [authToken]);

    useEffect(() => {
        if (!selectedSub) { setSubcontractorYears([]); return; }
        const fetchSubYears = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/subcontractors/year`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.ok) {
                    const allYears = await response.json();
                    const sub = subcontractors.find(s => s.id === parseInt(selectedSub));
                    setSubcontractorYears(allYears.filter(y => y.subcontractorName === sub?.name));
                }
            } catch (error) { console.error(error); }
        };
        fetchSubYears();
    }, [selectedSub, authToken, subcontractors]);
    
    useEffect(() => {
        if (!selectedSubYear) { setAvailableProcesses([]); return; }
        const fetchProcesses = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/auditprocesses?subcontractorYearId=${selectedSubYear}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.ok) setAvailableProcesses(await response.json());
            } catch (error) { console.error(error); }
        };
        fetchProcesses();
    }, [selectedSubYear, authToken]);

    const handleProcessToggle = (processId) => {
        setSelectedProcessIds(prev => prev.includes(processId) ? prev.filter(id => id !== processId) : [...prev, processId]);
    };

    const handleFileToggle = (fileId) => {
        setSelectedFileIds(prev => prev.includes(fileId) ? prev.filter(id => id !== fileId) : [...prev, fileId]);
    };

    const handleCreateAudit = async () => {
        if (!selectedSubYear || (selectedProcessIds.length === 0 && selectedFileIds.length === 0)) {
            showAlert("Selection Required", "Please select a subcontractor/year and add at least one process or file request.");
            return;
        }
        setIsSubmitting(true);
        const payload = {
            subcontractorYearId: parseInt(selectedSubYear),
            processIds: selectedProcessIds,
            fileIds: selectedFileIds
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/audits`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                showAlert("Success", "Audit created successfully!");
                navigate('/audits');
            } else {
                throw new Error("Failed to create audit.");
            }
        } catch (error) {
            showAlert("Error", error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <PageLayout title="Create New Audit" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <button onClick={() => navigate('/audits')} className="flex items-center text-sky-600 hover:underline">
                    <ArrowLeft size={18} className="mr-1" /> Back to Audits
                </button>
                 <div className="bg-white p-6 rounded-lg shadow space-y-4">
                     <h2 className="text-xl font-bold">Select Scope</h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <select value={selectedSub} onChange={e => setSelectedSub(e.target.value)} className="p-2 border rounded-md bg-white">
                             <option value="">Select Subcontractor...</option>
                             {subcontractors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                         </select>
                         <select value={selectedSubYear} onChange={e => setSelectedSubYear(e.target.value)} className="p-2 border rounded-md bg-white" disabled={!selectedSub}>
                             <option value="">Select Year Assignment...</option>
                             {subcontractorYears.map(sy => <option key={sy.id} value={sy.id}>{`${sy.companyName} / ${sy.mineName} / ${sy.yearName}`}</option>)}
                         </select>
                     </div>
                 </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold mb-2">Available Audit Processes</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto p-2 border rounded-md">
                            {availableProcesses.map(proc => (
                                <div key={proc.id} className="flex items-center">
                                    <input type="checkbox" id={`proc-${proc.id}`} checked={selectedProcessIds.includes(proc.id)} onChange={() => handleProcessToggle(proc.id)} className="h-4 w-4 rounded" />
                                    <label htmlFor={`proc-${proc.id}`} className="ml-2">{proc.name}</label>
                                </div>
                            ))}
                            {!selectedSubYear && <p className="text-sm text-gray-500">Select a year assignment to see processes.</p>}
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                         <h3 className="text-lg font-semibold mb-2">Available Global Files</h3>
                         <div className="space-y-2 max-h-60 overflow-y-auto p-2 border rounded-md">
                            {availableFiles.map(file => (
                                <div key={file.id} className="flex items-center">
                                    <input type="checkbox" id={`file-${file.id}`} checked={selectedFileIds.includes(file.id)} onChange={() => handleFileToggle(file.id)} className="h-4 w-4 rounded" />
                                    <label htmlFor={`file-${file.id}`} className="ml-2">{file.name}</label>
                                </div>
                            ))}
                         </div>
                    </div>
                </div>

                 <div className="flex justify-end mt-6">
                     <button onClick={handleCreateAudit} disabled={isSubmitting} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-green-300">
                        {isSubmitting ? 'Creating...' : 'Create Audit'}
                     </button>
                 </div>
            </div>
        </PageLayout>
    );
};

const CreateAuditPage = (props) => (
    <AlertProvider>
        <CreateAuditPageContent {...props} />
    </AlertProvider>
);

export default CreateAuditPage;

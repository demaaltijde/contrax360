

// // --- Main Page Component ---
// const ManageAuditPage = ({ user, onLogout, userRole, navigate }) => {
//     const [audit, setAudit] = useState(null);
//     const [isLoading, setIsLoading] = useState(true);
//     const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
//     const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
//     const [downloadTarget, setDownloadTarget] = useState(null);
//     const [newSampleTypeName, setNewSampleTypeName] = useState('');
//     const [newSampleData, setNewSampleData] = useState({});
//     const [analysisSelection, setAnalysisSelection] = useState({});
//     const [isAnalysisRunning, setIsAnalysisRunning] = useState(false);
    
//     const auditId = window.location.pathname.split('/').pop();
//     const authToken = localStorage.getItem('authToken');
//     const { showAlert } = useAlert();

//     const fetchAudit = useCallback(async () => {
//         setIsLoading(true);
//         try {
//             const response = await fetch(`${API_BASE_URL}/api/audits/${auditId}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
//             if (response.ok) {
//                 setAudit(await response.json());
//             } else if (response.status === 401) {
//                 onLogout();
//             } else {
//                 throw new Error("Failed to fetch audit details.");
//             }
//         } catch (error) { 
//             console.error(error);
//             showAlert("Error", error.message);
//         } finally {
//             setIsLoading(false);
//         }
//     }, [auditId, authToken, onLogout, showAlert]);

//     useEffect(() => {
//         fetchAudit();
//     }, [fetchAudit]);

//     const handleActivateSamples = async () => { /* ... */ };
//     const handleCreateSampleType = async () => { /* ... */ };
//     const handleCreateSample = async (sampleTypeId) => { /* ... */ };
//     const handleSampleInputChange = (sampleTypeId, field, value) => { /* ... */ };

//     const handleOpenDownloadModal = (item, itemType) => {
//         setDownloadTarget({ item, itemType });
//         setIsDownloadModalOpen(true);
//     };

//     const handleRunAnalysis = async (fileRequest) => {
//         const analysisType = analysisSelection[fileRequest.id];
//         if (!analysisType) {
//             showAlert("No Analysis Selected", "Please select an analysis type from the dropdown.");
//             return;
//         }
        
//         setIsAnalysisRunning(true);
//         try {
//             // NOTE: The 'sourceFileKey' needs to be stored in the database when a file is uploaded.
//             // This is a placeholder value and will need to be replaced with the actual key from the database.
//             const sourceFileKey = "path/to/your/source_file.xlsx"; 

//             const response = await fetch(`${API_BASE_URL}/api/reporting/run-lead-schedule`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                 body: JSON.stringify({
//                     sourceFileKey: sourceFileKey, 
//                     subcontractorYearId: audit.subcontractorYearId
//                 })
//             });
//             const result = await response.json();
//             if (!response.ok) throw new Error(result.message || "Failed to run analysis.");
            
//             showAlert("Success", `Analysis complete. Output file: ${result.outputKey}`);
//         } catch (error) {
//             showAlert("Analysis Failed", error.message);
//         } finally {
//             setIsAnalysisRunning(false);
//         }
//     };

//     if (isLoading || !audit) {
//         return <PageLayout title="Loading Audit..." user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><div className="p-6">Loading...</div></PageLayout>;
//     }

//     return (
//         <PageLayout title="Manage Audit" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
//             <div className="p-6 space-y-6">
//                 <button onClick={() => navigate('/audits')} className="flex items-center text-sky-600 hover:underline"><ArrowLeft size={18} className="mr-1" /> Back to Audits List</button>
                
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <div className="bg-white p-6 rounded-lg shadow space-y-4">
//                         <div className="flex justify-between items-center">
//                             <h2 className="text-xl font-bold">Audit Items</h2>
//                             <div className="flex space-x-2">
//                                 <button onClick={() => setAddItemModalOpen(true)} className="flex items-center text-sm bg-sky-100 text-sky-700 px-3 py-1 rounded-md hover:bg-sky-200"><PlusCircle size={16} className="mr-2"/>Add Items</button>
//                             </div>
//                         </div>
//                         <h3 className="font-semibold text-gray-700">Processes</h3>
//                         <ul className="space-y-2">{audit.processStatuses.map(p => <li key={p.id} className="flex justify-between items-center p-2 bg-gray-50 rounded"><span>{p.auditProcess.name}</span>{p.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(p, 'process')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}</li>)}</ul>
//                         <h3 className="font-semibold text-gray-700 mt-4">Requested Files</h3>
//                         <ul className="space-y-2">{audit.fileRequests.map(fr => (
//                             <li key={fr.id} className="p-2 bg-gray-50 rounded">
//                                 <div className="flex justify-between items-center">
//                                     <span>{fr.fileName}</span>
//                                     <div className="flex items-center space-x-2">
//                                         <StatusIndicator isUploaded={fr.status !== 'Not Uploaded'} />
//                                         {fr.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(fr, 'file')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
//                                     </div>
//                                 </div>
//                                 {fr.status !== 'Not Uploaded' && (
//                                     <div className="mt-2 pt-2 border-t flex items-center space-x-2">
//                                         <select 
//                                             value={analysisSelection[fr.id] || ''}
//                                             onChange={e => setAnalysisSelection(prev => ({...prev, [fr.id]: e.target.value}))}
//                                             className="p-1 text-xs border rounded-md bg-white w-full"
//                                         >
//                                             <option value="">Run Analysis...</option>
//                                             <option value="lead-schedule">Lead Schedule</option>
//                                         </select>
//                                         <button 
//                                             onClick={() => handleRunAnalysis(fr)}
//                                             disabled={!analysisSelection[fr.id] || isAnalysisRunning}
//                                             className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
//                                         >
//                                             <Play size={14} />
//                                         </button>
//                                     </div>
//                                 )}
//                             </li>
//                         ))}</ul>
//                     </div>

//                     <div className="bg-white p-6 rounded-lg shadow space-y-4">
//                          <h2 className="text-xl font-bold">Sampling</h2>
//                          {!audit.samplesActivated ? (
//                              <button onClick={handleActivateSamples} className="w-full bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600">Activate Samples</button>
//                          ) : (
//                             <div>
//                                 <div className="flex gap-2 mb-4">
//                                     <input type="text" value={newSampleTypeName} onChange={(e) => setNewSampleTypeName(e.target.value)} placeholder="New Sample Type Name" className="flex-grow p-2 border rounded-md" />
//                                     <button onClick={handleCreateSampleType} className="px-4 py-2 bg-gray-200 rounded-md font-medium hover:bg-gray-300">Add Type</button>
//                                 </div>
//                                 <div className="space-y-4 max-h-[60vh] overflow-y-auto">
//                                     {audit.sampleTypes.map(st => (
//                                         <div key={st.id} className="p-4 border rounded-lg bg-gray-50">
//                                             <h4 className="font-bold text-lg">{st.name}</h4>
//                                             <ul className="mt-2 space-y-2">
//                                                 {st.samples.map(sample => (
//                                                     <li key={sample.id} className="flex justify-between items-center text-sm p-3 bg-white rounded-md border">
//                                                         <div>
//                                                             <span className="font-medium text-gray-700">{sample.name}</span>
//                                                             {sample.description && <p className="text-xs text-gray-500">{sample.description}</p>}
//                                                         </div>
//                                                         {sample.isUploaded && <button onClick={() => handleOpenDownloadModal(sample, 'sample')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
//                                                     </li>
//                                                 ))}
//                                             </ul>
//                                             <div className="mt-4 pt-4 border-t">
//                                                 <div className="flex gap-2 items-start">
//                                                     <div className="flex-grow space-y-1">
//                                                         <input type="text" onKeyDown={(e) => { if (e.key === 'Enter') handleCreateSample(st.id); }} value={newSampleData[st.id]?.name || ''} onChange={(e) => handleSampleInputChange(st.id, 'name', e.target.value)} placeholder="New Sample Name" className="p-1 border rounded w-full text-sm" />
//                                                         <input type="text" onKeyDown={(e) => { if (e.key === 'Enter') handleCreateSample(st.id); }} value={newSampleData[st.id]?.description || ''} onChange={(e) => handleSampleInputChange(st.id, 'description', e.target.value)} placeholder="Description (optional)" className="p-1 border rounded w-full text-sm" />
//                                                     </div>
//                                                     <button onClick={() => handleCreateSample(st.id)} className="p-2 bg-sky-100 text-sky-700 rounded-md hover:bg-sky-200"><PlusCircle size={18} /></button>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                          )}
//                     </div>
//                 </div>
//             </div>
//             <AddItemsModal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} audit={audit} onItemsAdded={fetchAudit} showAlert={showAlert} />
//             <DownloadFilesModal isOpen={isDownloadModalOpen} onClose={() => setIsDownloadModalOpen(false)} auditId={audit.id} item={downloadTarget?.item} itemType={downloadTarget?.itemType} authToken={authToken} showAlert={showAlert} />
//         </PageLayout>
//     );
// };

// export default ManageAuditPage;

// src/pages/ManageAuditPage.jsx
import React, { useState, useEffect, useCallback, createContext } from 'react';
import { ArrowLeft, Download, PlusCircle, Trash2, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck, FileCheck, BookCopy, CheckCircle, XCircle, ChevronDown, Play } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';
import { useAlert } from '../App';
import { saveAs } from 'file-saver';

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



const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};

const TimeTracker = ({ createdAt, completedAt }) => {
    const [time, setTime] = useState('');
    useEffect(() => {
        const calculateTime = () => {
            if (completedAt) {
                const diff = new Date(completedAt) - new Date(createdAt);
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                setTime(`Completed in: ${days}d ${hours}h`);
            } else {
                const diff = new Date() - new Date(createdAt);
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                setTime(`Pending for: ${days}d ${hours}h`);
            }
        };
        calculateTime();
        const intervalId = setInterval(calculateTime, 60000);
        return () => clearInterval(intervalId);
    }, [createdAt, completedAt]);
    return <span className="text-xs text-gray-500">{time}</span>;
};

const AddItemsModal = ({ isOpen, onClose, audit, onItemsAdded }) => {
    const [availableProcesses, setAvailableProcesses] = useState([]);
    const [selectedProcesses, setSelectedProcesses] = useState([]);
    const [newFileName, setNewFileName] = useState('');
    const [filesToAdd, setFilesToAdd] = useState([]);
    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        if (isOpen && audit) {
            const fetchProcesses = async () => {
                const response = await fetch(`${API_BASE_URL}/api/auditprocesses?subcontractorYearId=${audit.subcontractorYearId}`, { headers: { 'Authorization': `Bearer ${authToken}` }});
                if (response.ok) {
                    const allProcesses = await response.json();
                    const existingProcessIds = audit.processStatuses.map(ps => ps.auditProcess.id);
                    setAvailableProcesses(allProcesses.filter(p => !existingProcessIds.includes(p.id)));
                }
            };
            fetchProcesses();
        }
    }, [isOpen, audit, authToken]);

    const handleAddFileToList = () => {
        if (!newFileName.trim() || filesToAdd.includes(newFileName.trim())) return;
        setFilesToAdd([...filesToAdd, newFileName.trim()]);
        setNewFileName('');
    };

    const handleSave = async () => {
        try {
            if (selectedProcesses.length > 0) {
                await fetch(`${API_BASE_URL}/api/audits/${audit.id}/processes`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                    body: JSON.stringify({ processIds: selectedProcesses })
                });
            }
            if (filesToAdd.length > 0) {
                 await fetch(`${API_BASE_URL}/api/audits/${audit.id}/files`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                    body: JSON.stringify({ fileNames: filesToAdd })
                });
            }
            onItemsAdded();
            onClose();
        } catch (error) {
            alert("Failed to add items.");
        }
    };

    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Add Items to Audit</h2>
            <div className="space-y-4">
                <div>
                    <h3 className="font-semibold">Add Processes</h3>
                    <div className="p-2 border rounded-md max-h-40 overflow-y-auto space-y-1 mt-1">
                        {availableProcesses.length > 0 ? availableProcesses.map(p => (
                             <label key={p.id} className="flex items-center space-x-2"><input type="checkbox" onChange={() => setSelectedProcesses(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])} /><span>{p.name}</span></label>
                        )) : <p className="text-sm text-gray-500">No more processes to add.</p>}
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold">Add File Requests</h3>
                    <div className="flex gap-2 mt-1">
                        <input type="text" value={newFileName} onChange={e => setNewFileName(e.target.value)} placeholder="File name..." className="p-2 border rounded-md flex-grow" />
                        <button onClick={handleAddFileToList} className="px-4 py-2 bg-gray-200 rounded-md">Add</button>
                    </div>
                    <ul className="list-disc list-inside mt-2">{filesToAdd.map(f => <li key={f}>{f}</li>)}</ul>
                </div>
                <div className="flex justify-end pt-4"><button onClick={handleSave} className="px-6 py-2 bg-sky-600 text-white rounded-lg">Save Items</button></div>
            </div>
        </Modal>
    );
};

const DownloadFilesModal = ({ isOpen, onClose, auditId, item, itemType, authToken, showAlert }) => {
    const [files, setFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isOpen && item) {
            const fetchFiles = async () => {
                setIsLoading(true);
                try {
                    const response = await fetch(`${API_BASE_URL}/api/audits/${auditId}/files/${itemType}/${item.id}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                    if (response.ok) {
                        setFiles(await response.json());
                    } else {
                        throw new Error("Could not fetch file list for this item.");
                    }
                } catch (error) {
                    showAlert("Error", error.message);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchFiles();
        }
    }, [isOpen, auditId, item, itemType, authToken, showAlert]);

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h3 className="text-lg font-bold mb-4">Download Files for: {item?.auditProcess?.name || item?.fileName || item?.name}</h3>
            <div className="max-h-80 overflow-y-auto p-2 border rounded-md space-y-2">
                {isLoading ? <p>Loading files...</p> : files.length > 0 ? (
                    files.map(file => (
                        <a key={file.fileName} href={file.downloadUrl} target="_blank" rel="noopener noreferrer"
                           className="flex items-center justify-between p-2 bg-gray-50 hover:bg-gray-100 rounded-md">
                            <span className="text-sm font-medium text-gray-800 break-all">{file.fileName}</span>
                            <Download size={16} className="text-sky-600 flex-shrink-0 ml-4" />
                        </a>
                    ))
                ) : <p className="text-sm text-gray-500">No files found for this item.</p>}
            </div>
        </Modal>
    );
};


const DownloadModal = ({ isOpen, onClose, audit, authToken, showAlert }) => {
    const [files, setFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isOpen && audit) {
            const fetchFiles = async () => {
                setIsLoading(true);
                try {
                    const response = await fetch(`${API_BASE_URL}/api/audits/${audit.id}/downloadable-files`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                    if (response.ok) {
                        setFiles(await response.json());
                    } else {
                        throw new Error("Could not fetch file list.");
                    }
                } catch (error) {
                    showAlert("Error", error.message);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchFiles();
        }
    }, [isOpen, audit, authToken, showAlert]);

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h3 className="text-lg font-bold mb-4">Download Uploaded Files</h3>
            <div className="max-h-80 overflow-y-auto p-2 border rounded-md space-y-2">
                {isLoading ? <p>Loading files...</p> : files.length > 0 ? (
                    files.map(file => (
                        <a 
                            key={file.fileName} 
                            href={file.downloadUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-2 bg-gray-50 hover:bg-gray-100 rounded-md"
                        >
                            <span className="text-sm font-medium text-gray-800 break-all">{file.fileName}</span>
                            <Download size={16} className="text-sky-600 flex-shrink-0 ml-4" />
                        </a>
                    ))
                ) : <p className="text-sm text-gray-500">No files found for this audit.</p>}
            </div>
        </Modal>
    );
};
const StatusIndicator = ({ isUploaded }) => {
    return isUploaded ? (
        <span className="flex items-center text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full">
            <CheckCircle size={14} className="mr-1"/> Uploaded
        </span>
    ) : (
        <span className="flex items-center text-xs font-semibold text-red-700 bg-red-100 px-2 py-1 rounded-full">
            <XCircle size={14} className="mr-1"/> Not Uploaded
        </span>
    );
};


// --- Main Page Component ---
const ManageAuditPageContent = ({ user, onLogout, userRole, navigate }) => {
    const [audit, setAudit] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
    const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
    const [downloadTarget, setDownloadTarget] = useState(null);
    const [analysisSelection, setAnalysisSelection] = useState({});
    const [isAnalysisRunning, setIsAnalysisRunning] = useState(false);
    
    const auditId = window.location.pathname.split('/').pop();
    const authToken = localStorage.getItem('authToken');
    const { showAlert } = useAlert();

    const fetchAudit = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/audits/${auditId}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setAudit(await response.json());
            else if (response.status === 401) onLogout();
            else throw new Error("Failed to fetch audit details.");
        } catch (error) { 
            console.error(error);
            showAlert("Error", error.message);
        } finally {
            setIsLoading(false);
        }
    }, [auditId, authToken, onLogout, showAlert]);

    useEffect(() => { fetchAudit(); }, [fetchAudit]);

    const handleRunAnalysis = async (fileRequest) => {
        const analysisType = analysisSelection[fileRequest.id];
        if (!analysisType) {
            showAlert("No Analysis Selected", "Please select an analysis type from the dropdown.");
            return;
        }
        
        if (!fileRequest.s3ObjectKey) {
            showAlert("Missing File Path", "The path to the uploaded file is missing. Please try re-uploading the file.");
            return;
        }

        setIsAnalysisRunning(true);
        try {
            const endpoint = analysisType === 'lead-schedule' 
                ? '/api/reporting/run-lead-schedule' 
                : '/api/reporting/run-report-input';
            
            const outputFileName = analysisType === 'lead-schedule'
                ? `Lead_Schedule_${audit.id}.xlsx`
                : `Report_Input_${audit.id}.xlsx`;

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({
                    sourceFileKey: fileRequest.s3ObjectKey, 
                    subcontractorYearId: audit.subcontractorYearId
                })
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to run analysis.");
            }
            
            const blob = await response.blob();
            saveAs(blob, outputFileName);
            showAlert("Success", `${analysisType === 'lead-schedule' ? 'Lead Schedule' : 'Report Input'} has been downloaded.`);

        } catch (error) {
            showAlert("Analysis Failed", error.message);
        } finally {
            setIsAnalysisRunning(false);
        }
    };
    
    const handleOpenDownloadModal = (item, itemType) => {
        setDownloadTarget({ item, itemType });
        setIsDownloadModalOpen(true);
    };

    if (isLoading || !audit) {
        return <PageLayout title="Loading Audit..." user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><div className="p-6">Loading...</div></PageLayout>;
    }

    return (
        <PageLayout title="Manage Audit" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <button onClick={() => navigate('/audits')} className="flex items-center text-sky-600 hover:underline"><ArrowLeft size={18} className="mr-1" /> Back to Audits List</button>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Audit Items</h2>
                            <button onClick={() => setAddItemModalOpen(true)} className="flex items-center text-sm bg-sky-100 text-sky-700 px-3 py-1 rounded-md hover:bg-sky-200"><PlusCircle size={16} className="mr-2"/>Add Items</button>
                        </div>
                        
                        <h3 className="font-semibold text-gray-700 mt-4">Requested Files</h3>
                        <ul className="space-y-2">{audit.fileRequests.map(fr => (
                            <li key={fr.id} className="p-2 bg-gray-50 rounded">
                                <div className="flex justify-between items-center">
                                    <span>{fr.storedFile?.name || fr.fileName}</span>
                                    <div className="flex items-center space-x-2">
                                        <StatusIndicator isUploaded={fr.status !== 'Not Uploaded'} />
                                        {fr.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(fr, 'file')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
                                    </div>
                                </div>
                                {fr.status !== 'Not Uploaded' && (
                                    <div className="mt-2 pt-2 border-t flex items-center space-x-2">
                                        <select 
                                            value={analysisSelection[fr.id] || ''}
                                            onChange={e => setAnalysisSelection(prev => ({...prev, [fr.id]: e.target.value}))}
                                            className="p-1 text-xs border rounded-md bg-white w-full"
                                        >
                                            <option value="">Run Analysis...</option>
                                            <option value="lead-schedule">Lead Schedule</option>
                                            <option value="report-input">Report Input</option>
                                        </select>
                                        <button 
                                            onClick={() => handleRunAnalysis(fr)}
                                            disabled={!analysisSelection[fr.id] || isAnalysisRunning}
                                            className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                        >
                                            <Play size={14} />
                                        </button>
                                    </div>
                                )}
                            </li>
                        ))}</ul>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                         <h2 className="text-xl font-bold">Sampling</h2>
                         {/* ... Sampling UI ... */}
                    </div>
                </div>
            </div>
            <AddItemsModal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} audit={audit} onItemsAdded={fetchAudit} showAlert={showAlert} />
            <DownloadFilesModal isOpen={isDownloadModalOpen} onClose={() => setIsDownloadModalOpen(false)} auditId={audit.id} item={downloadTarget?.item} itemType={downloadTarget?.itemType} authToken={authToken} showAlert={showAlert} />
        </PageLayout>
    );
};

const ManageAuditPage = (props) => (
    <AlertProvider>
        <ManageAuditPageContent {...props} />
    </AlertProvider>
);

export default ManageAuditPage;

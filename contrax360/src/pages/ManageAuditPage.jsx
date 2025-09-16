
// import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
// import { ArrowLeft, Download, PlusCircle, Trash2, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck, FileCheck, BookCopy, CheckCircle, XCircle, ChevronDown, Play, UploadCloud } from 'lucide-react';
// import { saveAs } from 'file-saver';
// import PageLayout from '../components/layout/PageLayout';

// const API_BASE_URL = 'http://localhost:5005';


// // =================================================================================
// // ALERT MODAL SYSTEM (Context, Provider, Hook, Component)
// // =================================================================================
// const AlertContext = createContext();
// const useAlert = () => useContext(AlertContext);

// const AlertModal = ({ isOpen, onClose, title, message }) => {
//     if (!isOpen) return null;
//     return (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[9999]">
//             <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
//                 <h3 className="text-lg font-bold text-gray-800">{title}</h3>
//                 <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{message}</p>
//                 <div className="mt-6 flex justify-end">
//                     <button
//                         onClick={onClose}
//                         className="px-6 py-2 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
//                     >
//                         OK
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// const AlertProvider = ({ children }) => {
//     const [alertState, setAlertState] = useState({ isOpen: false, title: '', message: '' });

//     const showAlert = useCallback((title, message) => {
//         setAlertState({ isOpen: true, title, message });
//     }, []);

//     const hideAlert = () => {
//         setAlertState({ isOpen: false, title: '', message: '' });
//     };

//     return (
//         <AlertContext.Provider value={{ showAlert }}>
//             {children}
//             <AlertModal
//                 isOpen={alertState.isOpen}
//                 onClose={hideAlert}
//                 title={alertState.title}
//                 message={alertState.message}
//             />
//         </AlertContext.Provider>
//     );
// };



// const Modal = ({ children, isOpen, onClose }) => {
//     if (!isOpen) return null;
//     return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
// };

// const TimeTracker = ({ createdAt, completedAt }) => {
//     const [time, setTime] = useState('');
//     useEffect(() => {
//         const calculateTime = () => {
//             if (completedAt) {
//                 const diff = new Date(completedAt) - new Date(createdAt);
//                 const days = Math.floor(diff / (1000 * 60 * 60 * 24));
//                 const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
//                 setTime(`Completed in: ${days}d ${hours}h`);
//             } else {
//                 const diff = new Date() - new Date(createdAt);
//                 const days = Math.floor(diff / (1000 * 60 * 60 * 24));
//                 const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
//                 setTime(`Pending for: ${days}d ${hours}h`);
//             }
//         };
//         calculateTime();
//         const intervalId = setInterval(calculateTime, 60000);
//         return () => clearInterval(intervalId);
//     }, [createdAt, completedAt]);
//     return <span className="text-xs text-gray-500">{time}</span>;
// };

// const AddItemsModal = ({ isOpen, onClose, audit, onItemsAdded }) => {
//     const [availableProcesses, setAvailableProcesses] = useState([]);
//     const [selectedProcesses, setSelectedProcesses] = useState([]);
//     const [newFileName, setNewFileName] = useState('');
//     const [filesToAdd, setFilesToAdd] = useState([]);
//     const authToken = localStorage.getItem('authToken');

//     useEffect(() => {
//         if (isOpen && audit) {
//             const fetchProcesses = async () => {
//                 const response = await fetch(`${API_BASE_URL}/api/auditprocesses?subcontractorYearId=${audit.subcontractorYearId}`, { headers: { 'Authorization': `Bearer ${authToken}` }});
//                 if (response.ok) {
//                     const allProcesses = await response.json();
//                     const existingProcessIds = audit.processStatuses.map(ps => ps.auditProcess.id);
//                     setAvailableProcesses(allProcesses.filter(p => !existingProcessIds.includes(p.id)));
//                 }
//             };
//             fetchProcesses();
//         }
//     }, [isOpen, audit, authToken]);

//     const handleAddFileToList = () => {
//         if (!newFileName.trim() || filesToAdd.includes(newFileName.trim())) return;
//         setFilesToAdd([...filesToAdd, newFileName.trim()]);
//         setNewFileName('');
//     };

//     const handleSave = async () => {
//         try {
//             if (selectedProcesses.length > 0) {
//                 await fetch(`${API_BASE_URL}/api/audits/${audit.id}/processes`, {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                     body: JSON.stringify({ processIds: selectedProcesses })
//                 });
//             }
//             if (filesToAdd.length > 0) {
//                  await fetch(`${API_BASE_URL}/api/audits/${audit.id}/files`, {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                     body: JSON.stringify({ fileNames: filesToAdd })
//                 });
//             }
//             onItemsAdded();
//             onClose();
//         } catch (error) {
//             alert("Failed to add items.");
//         }
//     };

//     if (!isOpen) return null;
//     return (
//         <Modal isOpen={isOpen} onClose={onClose}>
//             <h2 className="text-xl font-bold mb-4">Add Items to Audit</h2>
//             <div className="space-y-4">
//                 <div>
//                     <h3 className="font-semibold">Add Processes</h3>
//                     <div className="p-2 border rounded-md max-h-40 overflow-y-auto space-y-1 mt-1">
//                         {availableProcesses.length > 0 ? availableProcesses.map(p => (
//                              <label key={p.id} className="flex items-center space-x-2"><input type="checkbox" onChange={() => setSelectedProcesses(prev => prev.includes(p.id) ? prev.filter(id => id !== p.id) : [...prev, p.id])} /><span>{p.name}</span></label>
//                         )) : <p className="text-sm text-gray-500">No more processes to add.</p>}
//                     </div>
//                 </div>
//                 <div>
//                     <h3 className="font-semibold">Add File Requests</h3>
//                     <div className="flex gap-2 mt-1">
//                         <input type="text" value={newFileName} onChange={e => setNewFileName(e.target.value)} placeholder="File name..." className="p-2 border rounded-md flex-grow" />
//                         <button onClick={handleAddFileToList} className="px-4 py-2 bg-gray-200 rounded-md">Add</button>
//                     </div>
//                     <ul className="list-disc list-inside mt-2">{filesToAdd.map(f => <li key={f}>{f}</li>)}</ul>
//                 </div>
//                 <div className="flex justify-end pt-4"><button onClick={handleSave} className="px-6 py-2 bg-sky-600 text-white rounded-lg">Save Items</button></div>
//             </div>
//         </Modal>
//     );
// };

// const AddCompanyDataModal = ({ isOpen, onClose, audit, onCompanyDataAdded }) => {
//     const [fileName, setFileName] = useState('');
//     const authToken = localStorage.getItem('authToken');
//     const { showAlert } = useAlert();

//     const handleSave = async () => {
//         if (!fileName.trim()) {
//             showAlert("Validation Error", "File name cannot be empty.");
//             return;
//         }
//         try {
//             const response = await fetch(`${API_BASE_URL}/api/audits/${audit.id}/companydata`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                 body: JSON.stringify({ fileName: fileName.trim() })
//             });
//             if (!response.ok) {
//                 const errorText = await response.text();
//                 throw new Error(errorText || "Failed to add company data request.");
//             }
//             onCompanyDataAdded();
//             onClose();
//             setFileName('');
//         } catch (error) {
//             showAlert("Error", error.message);
//         }
//     };

//     if (!isOpen) return null;
//     return (
//         <Modal isOpen={isOpen} onClose={onClose}>
//             <h2 className="text-xl font-bold mb-4">Add Company Data Request</h2>
//             <div className="space-y-4">
//                 <div>
//                     <h3 className="font-semibold">File Name</h3>
//                     <div className="flex gap-2 mt-1">
//                         <input type="text" value={fileName} onChange={e => setFileName(e.target.value)} placeholder="Enter file name..." className="p-2 border rounded-md flex-grow" />
//                     </div>
//                 </div>
//                 <div className="flex justify-end pt-4">
//                     <button onClick={handleSave} className="px-6 py-2 bg-sky-600 text-white rounded-lg">Add Request</button>
//                 </div>
//             </div>
//         </Modal>
//     );
// };

// const UploadModal = ({ isOpen, onClose, auditItemId, itemType, onUploadSuccess, subcontractorYearId, showAlert}) => {
//     const [file, setFile] = useState(null);
//     const [isUploading, setIsUploading] = useState(false);
//     const [dragActive, setDragActive] = useState(false);
//     const authToken = localStorage.getItem('authToken');

//     const handleFileChange = (e) => { if (e.target.files && e.target.files[0]) setFile(e.target.files[0]); };
//     const handleDrag = (e) => { e.preventDefault(); e.stopPropagation(); if (e.type === "dragenter" || e.type === "dragover") setDragActive(true); else if (e.type === "dragleave") setDragActive(false); };
//     const handleDrop = (e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); if (e.dataTransfer.files && e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };

//     const handleUpload = async () => {
//         if (!file) { showAlert("No File Selected", "Please select a file to upload."); return; }
//         setIsUploading(true);
//         try {
//             const presignedUrlResponse = await fetch(`${API_BASE_URL}/api/uploads/generate-presigned-url`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                 body: JSON.stringify({ fileName: file.name, auditItemId, itemType, subcontractorYearId })
//             });
//             if (!presignedUrlResponse.ok) throw new Error("Could not get upload URL from server.");
//             const { uploadUrl, objectKey } = await presignedUrlResponse.json();

//             const s3Response = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
//             if (!s3Response.ok) throw new Error("Failed to upload file to S3.");
            
//             const updateStatusResponse = await fetch(`${API_BASE_URL}/api/uploads/update-status`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                 body: JSON.stringify({ auditItemId, itemType, objectKey })
//             });
//             if (!updateStatusResponse.ok) throw new Error("File uploaded to S3, but failed to update status in our database.");

//             showAlert("Success", "File uploaded successfully!");
//             onUploadSuccess();
//             onClose();
//         } catch (error) {
//             showAlert("Upload Failed", error.message);
//         } finally {
//             setIsUploading(false);
//         }
//     };

//     return (
//         <Modal isOpen={isOpen} onClose={onClose}>
//             <h2 className="text-xl font-bold mb-4">Upload File</h2>
//             <div onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop} className={`border-2 border-dashed rounded-lg p-8 text-center ${dragActive ? 'border-sky-500 bg-sky-50' : 'border-gray-300'}`}>
//                 <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
//                 <label htmlFor="file-upload" className="relative cursor-pointer font-medium text-sky-600 hover:text-sky-500"><span>Select a file</span><input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} /></label>
//                 <p className="pl-1">or drag and drop</p>
//                 {file && <p className="text-sm text-gray-700 mt-4">Selected file: <strong>{file.name}</strong></p>}
//             </div>
//             <div className="mt-6 flex justify-end">
//                 <button onClick={handleUpload} disabled={!file || isUploading} className="px-6 py-2 bg-sky-600 text-white rounded-lg disabled:bg-sky-300">{isUploading ? 'Uploading...' : 'Upload'}</button>
//             </div>
//         </Modal>
//     );
// };

// const DownloadFilesModal = ({ isOpen, onClose, auditId, item, itemType, authToken, showAlert }) => {
//     const [files, setFiles] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);

//     useEffect(() => {
//         if (isOpen && item) {
//             const fetchFiles = async () => {
//                 setIsLoading(true);
//                 try {
//                     const response = await fetch(`${API_BASE_URL}/api/audits/${auditId}/files/${itemType}/${item.id}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
//                     if (response.ok) {
//                         setFiles(await response.json());
//                     } else {
//                         throw new Error("Could not fetch file list for this item.");
//                     }
//                 } catch (error) {
//                     showAlert("Error", error.message);
//                 } finally {
//                     setIsLoading(false);
//                 }
//             };
//             fetchFiles();
//         }
//     }, [isOpen, auditId, item, itemType, authToken, showAlert]);

//     return (
//         <Modal isOpen={isOpen} onClose={onClose}>
//             <h3 className="text-lg font-bold mb-4">Download Files for: {item?.auditProcess?.name || item?.fileName || item?.name}</h3>
//             <div className="max-h-80 overflow-y-auto p-2 border rounded-md space-y-2">
//                 {isLoading ? <p>Loading files...</p> : files.length > 0 ? (
//                     files.map(file => (
//                         <a key={file.fileName} href={file.downloadUrl} target="_blank" rel="noopener noreferrer"
//                             className="flex items-center justify-between p-2 bg-gray-50 hover:bg-gray-100 rounded-md">
//                             <span className="text-sm font-medium text-gray-800 break-all">{file.fileName}</span>
//                             <Download size={16} className="text-sky-600 flex-shrink-0 ml-4" />
//                         </a>
//                     ))
//                 ) : <p className="text-sm text-gray-500">No files found for this item.</p>}
//             </div>
//         </Modal>
//     );
// };


// const DownloadModal = ({ isOpen, onClose, audit, authToken, showAlert }) => {
//     const [files, setFiles] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);

//     useEffect(() => {
//         if (isOpen && audit) {
//             const fetchFiles = async () => {
//                 setIsLoading(true);
//                 try {
//                     const response = await fetch(`${API_BASE_URL}/api/audits/${audit.id}/downloadable-files`, { headers: { 'Authorization': `Bearer ${authToken}` } });
//                     if (response.ok) {
//                         setFiles(await response.json());
//                     } else {
//                         throw new Error("Could not fetch file list.");
//                     }
//                 } catch (error) {
//                     showAlert("Error", error.message);
//                 } finally {
//                     setIsLoading(false);
//                 }
//             };
//             fetchFiles();
//         }
//     }, [isOpen, audit, authToken, showAlert]);

//     return (
//         <Modal isOpen={isOpen} onClose={onClose}>
//             <h3 className="text-lg font-bold mb-4">Download Uploaded Files</h3>
//             <div className="max-h-80 overflow-y-auto p-2 border rounded-md space-y-2">
//                 {isLoading ? <p>Loading files...</p> : files.length > 0 ? (
//                     files.map(file => (
//                         <a
//                             key={file.fileName}
//                             href={file.downloadUrl}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="flex items-center justify-between p-2 bg-gray-50 hover:bg-gray-100 rounded-md"
//                         >
//                             <span className="text-sm font-medium text-gray-800 break-all">{file.fileName}</span>
//                             <Download size={16} className="text-sky-600 flex-shrink-0 ml-4" />
//                         </a>
//                     ))
//                 ) : <p className="text-sm text-gray-500">No files found for this audit.</p>}
//             </div>
//         </Modal>
//     );
// };
// const StatusIndicator = ({ isUploaded }) => {
//     return isUploaded ? (
//         <span className="flex items-center text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full">
//             <CheckCircle size={14} className="mr-1"/> Uploaded
//         </span>
//     ) : (
//         <span className="flex items-center text-xs font-semibold text-red-700 bg-red-100 px-2 py-1 rounded-full">
//             <XCircle size={14} className="mr-1"/> Not Uploaded
//         </span>
//     );
// };


// // --- Main Page Component ---
// const ManageAuditPageContent = ({ user, onLogout, userRole, navigate }) => {
//     const [audit, setAudit] = useState(null);
//     const [isLoading, setIsLoading] = useState(true);
//     const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
//     const [isCompanyDataModalOpen, setCompanyDataModalOpen] = useState(false);
//     const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
//     const [uploadTarget, setUploadTarget] = useState({ id: null, type: '' });
//     const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
//     const [downloadTarget, setDownloadTarget] = useState(null);
//     const [analysisSelection, setAnalysisSelection] = useState({});
    
//     // State for tracking analysis jobs
//     const [analysisJobs, setAnalysisJobs] = useState({});

//     const auditId = window.location.pathname.split('/').pop();
//     const authToken = localStorage.getItem('authToken');
//     const { showAlert } = useAlert();

//     const fetchAudit = useCallback(async () => {
//         setIsLoading(true);
//         try {
//             const response = await fetch(`${API_BASE_URL}/api/audits/${auditId}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
//             if (response.ok) {
//                 const auditData = await response.json();
//                 setAudit(auditData);
//             }
//             else if (response.status === 401) onLogout();
//             else throw new Error("Failed to fetch audit details.");
//         } catch (error) {
//             console.error(error);
//             showAlert("Error", error.message);
//         } finally {
//             setIsLoading(false);
//         }
//     }, [auditId, authToken, onLogout, showAlert]);

//     useEffect(() => { fetchAudit(); }, [fetchAudit]);

//     // Polling effect for job statuses
//     useEffect(() => {
//         const activeJobs = Object.values(analysisJobs).filter(job => job.status === 'Running' || job.status === 'Pending');
//         if (activeJobs.length === 0) return;

//         const intervalId = setInterval(async () => {
//             for (const job of activeJobs) {
//                 try {
//                     const response = await fetch(`${API_BASE_URL}/api/reporting/status/${job.jobId}`, {
//                         headers: { 'Authorization': `Bearer ${authToken}` }
//                     });

//                     if (response.ok) {
//                         const statusData = await response.json();
//                         setAnalysisJobs(prev => ({
//                             ...prev,
//                             [job.fileRequestId]: { ...prev[job.fileRequestId], ...statusData }
//                         }));
//                     } else if (response.status === 404) {
//                         setAnalysisJobs(prev => ({
//                             ...prev,
//                             [job.fileRequestId]: { ...prev[job.fileRequestId], status: 'Failed', message: 'Job not found on server.' }
//                         }));
//                     }
//                 } catch (error) {
//                     console.error('Polling error:', error);
//                 }
//             }
//         }, 2000); // Poll every 2 seconds

//         return () => clearInterval(intervalId);
//     }, [analysisJobs, authToken]);


//     const handleRunAnalysis = async (fileRequest) => {
//         const analysisType = analysisSelection[fileRequest.id];
//         if (!analysisType) {
//             showAlert("No Analysis Selected", "Please select an analysis type from the dropdown.");
//             return;
//         }

//         if (!fileRequest.s3ObjectKey) {
//             showAlert("Missing File Path", "The path to the uploaded file is missing. Please try re-uploading the file.");
//             return;
//         }
        
//         setAnalysisJobs(prev => ({
//             ...prev,
//             [fileRequest.id]: {
//                 fileRequestId: fileRequest.id,
//                 status: 'Pending',
//                 progress: 0,
//                 message: 'Starting job...',
//                 jobId: null,
//                 type: analysisType 
//             }
//         }));

//         try {
//             const endpoint = analysisType === 'lead-schedule'
//                 ? '/api/reporting/start-lead-schedule'
//                 : '/api/reporting/start-report-input';

//             const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
//                 body: JSON.stringify({
//                     sourceFileKey: fileRequest.s3ObjectKey,
//                     subcontractorYearId: audit.subcontractorYearId
//                 })
//             });

//             if (!response.ok) {
//                 const errorText = await response.text();
//                 throw new Error(errorText || "Failed to start analysis job.");
//             }

//             const { jobId } = await response.json();
            
//             setAnalysisJobs(prev => ({
//                 ...prev,
//                 [fileRequest.id]: { ...prev[fileRequest.id], status: 'Running', jobId: jobId, message: 'Job is running...' }
//             }));

//         } catch (error) {
//             showAlert("Analysis Start Failed", error.message);
//              setAnalysisJobs(prev => ({
//                 ...prev,
//                 [fileRequest.id]: { ...prev[fileRequest.id], status: 'Failed', message: error.message }
//             }));
//         }
//     };

//     const handleDownloadResult = async (fileRequestId) => {
//         const job = analysisJobs[fileRequestId];
//         if (!job || job.status !== 'Completed' || !job.jobId) {
//             showAlert("Error", "Job is not complete or Job ID is missing.");
//             return;
//         }

//         try {
//             const response = await fetch(`${API_BASE_URL}/api/reporting/result/${job.jobId}`, {
//                 headers: { 'Authorization': `Bearer ${authToken}` }
//             });

//             if (!response.ok) {
//                 const errorText = await response.text();
//                 throw new Error(errorText || "Failed to download result.");
//             }
            
//             const contentDisposition = response.headers.get('content-disposition');
//             let fileName = job.type === 'lead-schedule'
//                 ? `Lead_Schedule_${audit.id}.xlsx`
//                 : `Report_Input_${audit.id}.xlsx`;

//             if (contentDisposition) {
//                 const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
//                 if (fileNameMatch && fileNameMatch.length === 2)
//                     fileName = fileNameMatch[1];
//             }

//             const blob = await response.blob();
//             saveAs(blob, fileName);

//             setAnalysisJobs(prev => {
//                 const newJobs = { ...prev };
//                 delete newJobs[fileRequestId];
//                 return newJobs;
//             });

//             setAnalysisSelection(prev => {
//                 const newSelection = { ...prev };
//                 delete newSelection[fileRequestId];
//                 return newSelection;
//             });

//         } catch (error) {
//             showAlert("Download Failed", error.message);
//         }
//     };

//     const handleAnalysisSelectionChange = (fileRequestId, newSelection) => {
//         setAnalysisSelection(prev => ({ ...prev, [fileRequestId]: newSelection }));
    
//         if (analysisJobs[fileRequestId]) {
//             setAnalysisJobs(prev => {
//                 const newJobs = { ...prev };
//                 delete newJobs[fileRequestId];
//                 return newJobs;
//             });
//         }
//     };


//     const handleOpenDownloadModal = (item, itemType) => {
//         setDownloadTarget({ item, itemType });
//         setIsDownloadModalOpen(true);
//     };
    
//     const handleOpenUploadModal = (itemId, type) => {
//         setUploadTarget({ id: itemId, type });
//         setIsUploadModalOpen(true);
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
//                             <button onClick={() => setAddItemModalOpen(true)} className="flex items-center text-sm bg-sky-100 text-sky-700 px-3 py-1 rounded-md hover:bg-sky-200"><PlusCircle size={16} className="mr-2"/>Add Items</button>
//                         </div>

//                         <h3 className="font-semibold text-gray-700 mt-4">Requested Files</h3>
//                         <ul className="space-y-2">{audit.fileRequests?.map(fr => {
//                             const currentJob = analysisJobs[fr.id];
//                             const isAnalysisRunning = currentJob && (currentJob.status === 'Running' || currentJob.status === 'Pending');

//                             return (
//                                 <li key={fr.id} className="p-2 bg-gray-50 rounded">
//                                     <div className="flex justify-between items-center">
//                                         <span>{fr.storedFile?.name || fr.fileName}</span>
//                                         <div className="flex items-center space-x-2">
//                                             <StatusIndicator isUploaded={fr.status !== 'Not Uploaded'} />
//                                             {fr.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(fr, 'file')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
//                                         </div>
//                                     </div>
//                                     {fr.status !== 'Not Uploaded' && (
//                                         <div className="mt-2 pt-2 border-t">
//                                             <div className="flex items-center space-x-2">
//                                                 <select
//                                                     value={analysisSelection[fr.id] || ''}
//                                                     onChange={e => handleAnalysisSelectionChange(fr.id, e.target.value)}
//                                                     className="p-1 text-xs border rounded-md bg-white w-full"
//                                                     disabled={isAnalysisRunning}
//                                                 >
//                                                     <option value="">Run Analysis...</option>
//                                                     <option value="lead-schedule">Lead Schedule</option>
//                                                     <option value="report-input">Report Input</option>
//                                                 </select>
//                                                 {currentJob?.status !== 'Completed' ? (
//                                                     <button
//                                                         onClick={() => handleRunAnalysis(fr)}
//                                                         disabled={!analysisSelection[fr.id] || isAnalysisRunning}
//                                                         className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
//                                                     >
//                                                         <Play size={14} />
//                                                     </button>
//                                                 ) : (
//                                                     <button
//                                                         onClick={() => handleDownloadResult(fr.id)}
//                                                         className="p-1.5 bg-sky-600 text-white rounded-md hover:bg-sky-700"
//                                                     >
//                                                         <Download size={14} />
//                                                     </button>
//                                                 )}
//                                             </div>
//                                              {currentJob && currentJob.status !== 'Completed' && (
//                                                 <div className="mt-2">
//                                                     <div className="w-full bg-gray-200 rounded-full h-2.5">
//                                                         <div
//                                                             className="bg-sky-600 h-2.5 rounded-full transition-all duration-300"
//                                                             style={{ width: `${currentJob.progress || 0}%` }}
//                                                         ></div>
//                                                     </div>
//                                                     <p className="text-xs text-gray-600 mt-1">{currentJob.message || '...'}</p>
//                                                 </div>
//                                             )}
//                                             {currentJob?.status === 'Completed' && (
//                                                 <div className="mt-2 text-xs text-green-700 font-semibold">
//                                                     Analysis complete. Ready to download.
//                                                 </div>
//                                             )}
//                                             {currentJob?.status === 'Failed' && (
//                                                 <div className="mt-2 text-xs text-red-700 font-semibold">
//                                                     Analysis Failed: {currentJob.message}
//                                                 </div>
//                                             )}
//                                         </div>
//                                     )}
//                                 </li>
//                             );
//                         })}</ul>
//                     </div>

//                     <div className="bg-white p-6 rounded-lg shadow space-y-4">
//                         <div className="flex justify-between items-center">
//                             <h2 className="text-xl font-bold">Company Data</h2>
//                             <button onClick={() => setCompanyDataModalOpen(true)} className="flex items-center text-sm bg-sky-100 text-sky-700 px-3 py-1 rounded-md hover:bg-sky-200"><PlusCircle size={16} className="mr-2"/>Add Company Data</button>
//                         </div>
//                         <ul className="space-y-2">
//                             {audit.companyDataItems && audit.companyDataItems.map(cd => (
//                                 <li key={cd.id} className="p-2 bg-gray-50 rounded">
//                                     <div className="flex justify-between items-center">
//                                         <span>{cd.fileName}</span>
//                                         <div className="flex items-center space-x-2">
//                                             <StatusIndicator isUploaded={cd.status !== 'Not Uploaded'} />
//                                             <button onClick={() => handleOpenUploadModal(cd.id, 'companydata')} className={`flex items-center px-3 py-1.5 rounded-lg text-sm transition-colors ${cd.status !== 'Not Uploaded' ? 'bg-yellow-400 text-blue-800 hover:bg-yellow-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}>
//                                                 <UploadCloud size={16} className="mr-2"/>{cd.status !== 'Not Uploaded' ? 'Re-upload' : 'Upload'}
//                                             </button>
//                                             {cd.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(cd, 'companydata')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
//                                         </div>
//                                     </div>
//                                 </li>
//                             ))}
//                         </ul>
//                     </div>
//                 </div>
//             </div>
//             <AddItemsModal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} audit={audit} onItemsAdded={fetchAudit} showAlert={showAlert} />
//             <AddCompanyDataModal isOpen={isCompanyDataModalOpen} onClose={() => setCompanyDataModalOpen(false)} audit={audit} onCompanyDataAdded={fetchAudit} />
//             <UploadModal
//                 isOpen={isUploadModalOpen}
//                 onClose={() => setIsUploadModalOpen(false)}
//                 auditItemId={uploadTarget.id}
//                 itemType={uploadTarget.type}
//                 onUploadSuccess={fetchAudit}
//                 subcontractorYearId={audit?.subcontractorYearId}
//                 showAlert={showAlert}
//             />
//             <DownloadFilesModal isOpen={isDownloadModalOpen} onClose={() => setIsDownloadModalOpen(false)} auditId={audit.id} item={downloadTarget?.item} itemType={downloadTarget?.itemType} authToken={authToken} showAlert={showAlert} />
//         </PageLayout>
//     );
// };

// const ManageAuditPage = (props) => (
//     <AlertProvider>
//         <ManageAuditPageContent {...props} />
//     </AlertProvider>
// );

// export default ManageAuditPage;

import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { ArrowLeft, Download, PlusCircle, Trash2, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck, FileCheck, BookCopy, CheckCircle, XCircle, ChevronDown, Play, UploadCloud } from 'lucide-react';
import { saveAs } from 'file-saver';
import PageLayout from '../components/layout/PageLayout'; // Removed to make component self-contained

const API_BASE_URL = 'http://localhost:5005';
// =================================================================================
// ALERT MODAL SYSTEM (Context, Provider, Hook, Component)
// =================================================================================
const AlertContext = createContext();
const useAlert = () => useContext(AlertContext);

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

const AddCompanyDataModal = ({ isOpen, onClose, audit, onAddSuccess }) => {
    const [fileName, setFileName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');
    const { showAlert } = useAlert();

    useEffect(() => {
        if (isOpen) {
            setFileName('');
        }
    }, [isOpen]);

    const handleAddRequest = async () => {
        if (!fileName.trim()) {
            showAlert("File Name Required", "Please provide a name for this file request.");
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/audits/${audit.id}/companydata`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({ fileName: fileName.trim() })
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to add company data request.");
            }
            showAlert("Success", "Request added successfully.");
            onAddSuccess();
            onClose();
        } catch (error) {
            showAlert("Error", error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Add Company Data Request</h2>
            <div className="space-y-4">
                <div>
                    <label className="block font-semibold mb-1">File Name</label>
                    <input
                        type="text"
                        value={fileName}
                        onChange={e => setFileName(e.target.value)}
                        placeholder="Enter the name of the file to be requested..."
                        className="p-2 border rounded-md w-full"
                    />
                </div>
                <div className="flex justify-end pt-4">
                    <button onClick={handleAddRequest} disabled={isSubmitting} className="px-6 py-2 bg-sky-600 text-white rounded-lg disabled:bg-sky-300">
                        {isSubmitting ? 'Adding...' : 'Add Request'}
                    </button>
                </div>
            </div>
        </Modal>
    );
};


const UploadModal = ({ isOpen, onClose, auditItemId, itemType, onUploadSuccess, subcontractorYearId, showAlert}) => {
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const authToken = localStorage.getItem('authToken');

    const handleFileChange = (e) => { if (e.target.files && e.target.files[0]) setFile(e.target.files[0]); };
    const handleDrag = (e) => { e.preventDefault(); e.stopPropagation(); if (e.type === "dragenter" || e.type === "dragover") setDragActive(true); else if (e.type === "dragleave") setDragActive(false); };
    const handleDrop = (e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); if (e.dataTransfer.files && e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };

    const handleUpload = async () => {
        if (!file) { showAlert("No File Selected", "Please select a file to upload."); return; }
        setIsUploading(true);
        try {
            const presignedUrlResponse = await fetch(`${API_BASE_URL}/api/uploads/generate-presigned-url`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({ fileName: file.name, auditItemId, itemType, subcontractorYearId })
            });
            if (!presignedUrlResponse.ok) throw new Error("Could not get upload URL from server.");
            const { uploadUrl, objectKey } = await presignedUrlResponse.json();

            const s3Response = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
            if (!s3Response.ok) throw new Error("Failed to upload file to S3.");
            
            const updateStatusResponse = await fetch(`${API_BASE_URL}/api/uploads/update-status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({ auditItemId, itemType, objectKey })
            });
            if (!updateStatusResponse.ok) throw new Error("File uploaded to S3, but failed to update status in our database.");

            showAlert("Success", "File uploaded successfully!");
            onUploadSuccess();
            onClose();
        } catch (error) {
            showAlert("Upload Failed", error.message);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Upload File</h2>
            <div onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop} className={`border-2 border-dashed rounded-lg p-8 text-center ${dragActive ? 'border-sky-500 bg-sky-50' : 'border-gray-300'}`}>
                <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                <label htmlFor="file-upload" className="relative cursor-pointer font-medium text-sky-600 hover:text-sky-500"><span>Select a file</span><input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} /></label>
                <p className="pl-1">or drag and drop</p>
                {file && <p className="text-sm text-gray-700 mt-4">Selected file: <strong>{file.name}</strong></p>}
            </div>
            <div className="mt-6 flex justify-end">
                <button onClick={handleUpload} disabled={!file || isUploading} className="px-6 py-2 bg-sky-600 text-white rounded-lg disabled:bg-sky-300">{isUploading ? 'Uploading...' : 'Upload'}</button>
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
    const [isCompanyDataModalOpen, setCompanyDataModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadTarget, setUploadTarget] = useState({ id: null, type: '' });
    const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
    const [downloadTarget, setDownloadTarget] = useState(null);
    const [leadScheduleFileId, setLeadScheduleFileId] = useState('');
    const [reportInputFileId, setReportInputFileId] = useState('');
    const [labourCostFile1Id, setLabourCostFile1Id] = useState('');
    const [labourCostFile2Id, setLabourCostFile2Id] = useState('');
    const [labourCostCompanyData1Id, setLabourCostCompanyData1Id] = useState('');
    const [labourCostCompanyData2Id, setLabourCostCompanyData2Id] = useState('');
    const [depreciationFileId, setDepreciationFileId] = useState('');
    const [depreciationCompanyDataId, setDepreciationCompanyDataId] = useState('');
    const [revenueCheckFileId, setRevenueCheckFileId] = useState('');
    const [generateReportFileId, setGenerateReportFileId] = useState('');
    
    // State for tracking analysis jobs
    const [analysisJobs, setAnalysisJobs] = useState({});
    
    const [revenueData, setRevenueData] = useState([]);
    const [isRevenueVisible, setIsRevenueVisible] = useState(false);
    const [isSamplingVisible, setIsSamplingVisible] = useState(false);


    const auditId = window.location.pathname.split('/').pop();
    const authToken = localStorage.getItem('authToken');
    const { showAlert } = useAlert();

    const fetchAudit = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/audits/${auditId}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) {
                const auditData = await response.json();
                setAudit(auditData);
            }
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

    // Effect to control visibility of new cards and fetch revenue data
    useEffect(() => {
        if (audit) {
            const painGainFile = audit.companyDataItems?.find(f => 
                f.fileName?.toLowerCase().includes('pain/gain') && f.status !== 'Not Uploaded'
            );
            if (painGainFile) {
                setIsRevenueVisible(true);
                // In a real application, you would fetch the parsed data from the backend here.
                // For now, we use mock data.
                setRevenueData([
                    { month: 'Jan-24', revenue: 150000 },
                    { month: 'Feb-24', revenue: 175000 },
                    { month: 'Mar-24', revenue: 162000 },
                ]);
            } else {
                setIsRevenueVisible(false);
                setRevenueData([]);
            }

            const generalLedgerFile = audit.fileRequests?.find(f => 
                (f.fileName?.toLowerCase().includes('general ledger') || f.storedFile?.name?.toLowerCase().includes('general ledger')) && 
                f.status !== 'Not Uploaded'
            );
            if (generalLedgerFile) {
                setIsSamplingVisible(true);
            } else {
                setIsSamplingVisible(false);
            }
        }
    }, [audit]);

    // Polling effect for job statuses
    useEffect(() => {
        const activeJobs = Object.values(analysisJobs).filter(job => job.status === 'Running' || job.status === 'Pending');
        if (activeJobs.length === 0) return;

        const intervalId = setInterval(async () => {
            for (const job of activeJobs) {
                try {
                    const response = await fetch(`${API_BASE_URL}/api/reporting/status/${job.jobId}`, {
                        headers: { 'Authorization': `Bearer ${authToken}` }
                    });

                    if (response.ok) {
                        const statusData = await response.json();
                        setAnalysisJobs(prev => ({
                            ...prev,
                            [job.jobKey]: { ...prev[job.jobKey], ...statusData }
                        }));
                    } else if (response.status === 404) {
                        setAnalysisJobs(prev => ({
                            ...prev,
                            [job.jobKey]: { ...prev[job.jobKey], status: 'Failed', message: 'Job not found on server.' }
                        }));
                    }
                } catch (error) {
                    console.error('Polling error:', error);
                }
            }
        }, 2000); // Poll every 2 seconds

        return () => clearInterval(intervalId);
    }, [analysisJobs, authToken]);


    const handleRunAnalysis = async (analysisType) => {
        let payloadBody = {};
        const jobKey = analysisType;

        switch (analysisType) {
            case 'lead-schedule':
            case 'report-input':
            case 'generate-report': // Added generate-report to this case
                const fileId = analysisType === 'lead-schedule' ? leadScheduleFileId : 
                               analysisType === 'report-input' ? reportInputFileId : generateReportFileId;
                if (!fileId) {
                    showAlert("No File Selected", "Please select the General Ledger file from the dropdown.");
                    return;
                }
                const fileRequest = audit.fileRequests.find(fr => fr.id === parseInt(fileId));
                if (!fileRequest || !fileRequest.s3ObjectKey) {
                    showAlert("Invalid File", "The selected file is invalid or missing a path.");
                    return;
                }
                payloadBody = {
                    sourceFileKey: fileRequest.s3ObjectKey,
                    subcontractorYearId: audit.subcontractorYearId
                };
                break;
            
            case 'labour-cost':
                if (!labourCostFile1Id || !labourCostFile2Id || !labourCostCompanyData1Id || !labourCostCompanyData2Id) {
                    showAlert("All Files Required", "Please select all four required files for the Labour Cost analysis.");
                    return;
                }
                const nationalsCostFile = audit.fileRequests.find(fr => fr.id === parseInt(labourCostFile1Id));
                const expatsCostFile = audit.fileRequests.find(fr => fr.id === parseInt(labourCostFile2Id));
                const allowedNationalsFile = audit.companyDataItems.find(cd => cd.id === parseInt(labourCostCompanyData1Id));
                const allowedExpatsFile = audit.companyDataItems.find(cd => cd.id === parseInt(labourCostCompanyData2Id));

                if (!nationalsCostFile?.s3ObjectKey || !expatsCostFile?.s3ObjectKey || !allowedNationalsFile?.s3ObjectKey || !allowedExpatsFile?.s3ObjectKey) {
                     showAlert("Invalid File Selection", "One or more of the selected files is invalid or missing a file path.");
                     return;
                }
                payloadBody = {
                    nationalsCostKey: nationalsCostFile.s3ObjectKey,
                    expatsCostKey: expatsCostFile.s3ObjectKey,
                    allowedNationalsKey: allowedNationalsFile.s3ObjectKey,
                    allowedExpatsKey: allowedExpatsFile.s3ObjectKey,
                    subcontractorYearId: audit.subcontractorYearId
                };
                break;

            case 'depreciation':
                 if (!depreciationFileId || !depreciationCompanyDataId) {
                    showAlert("All Files Required", "Please select both required files for the Depreciation analysis.");
                    return;
                }
                const fleetFile = audit.fileRequests.find(fr => fr.id === parseInt(depreciationFileId));
                const allowedAssetFile = audit.companyDataItems.find(cd => cd.id === parseInt(depreciationCompanyDataId));

                if (!fleetFile?.s3ObjectKey || !allowedAssetFile?.s3ObjectKey) {
                     showAlert("Invalid File Selection", "One or more of the selected files is invalid or missing a file path.");
                     return;
                }
                payloadBody = {
                    fleetDepreciationKey: fleetFile.s3ObjectKey,
                    allowedAssetDepreciationKey: allowedAssetFile.s3ObjectKey,
                    subcontractorYearId: audit.subcontractorYearId
                };
                break;
            
            case 'revenue-check':
                 if(!revenueCheckFileId) {
                    showAlert("No File Selected", "Please select the Pain/Gain Calculations file.");
                    return;
                }
                const revenueFileRequest = audit.fileRequests.find(fr => fr.id === parseInt(revenueCheckFileId));
                if (!revenueFileRequest || !revenueFileRequest.s3ObjectKey) {
                    showAlert("Invalid File", "The selected file is invalid or missing a path.");
                    return;
                }
                 payloadBody = {
                    auditId: audit.id,
                    sourceFileKey: revenueFileRequest.s3ObjectKey
                };
                
                // This is a synchronous call, not a background job
                try {
                    const response = await fetch(`${API_BASE_URL}/api/reporting/extract-revenue-data`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                        body: JSON.stringify(payloadBody)
                    });
                    const result = await response.json();
                     if (!response.ok) {
                        throw new Error(result.message || "Failed to extract revenue data.");
                    }
                    showAlert("Success", result.message);
                    fetchAudit(); // Refresh data to show new revenue check items
                } catch(error) {
                    showAlert("Error", error.message);
                }
                return; // End execution here for sync call

            case 'generate-findings':
                showAlert("Coming Soon", `The analysis runner for "generate findings" is not yet implemented.`);
                return;

            default:
                showAlert("Error", "Unknown analysis type.");
                return;
        }

        setAnalysisJobs(prev => ({
            ...prev,
            [jobKey]: {
                jobKey: jobKey,
                status: 'Pending',
                progress: 0,
                message: 'Starting job...',
                jobId: null,
                type: analysisType
            }
        }));

        try {
            const endpoint = `/api/reporting/start-${analysisType}`;

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(payloadBody)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to start analysis job.");
            }

            const { jobId } = await response.json();
            
            setAnalysisJobs(prev => ({
                ...prev,
                [jobKey]: { ...prev[jobKey], status: 'Running', jobId: jobId, message: 'Job is running...' }
            }));

        } catch (error) {
            showAlert("Analysis Start Failed", error.message);
             setAnalysisJobs(prev => ({
                ...prev,
                [jobKey]: { ...prev[jobKey], status: 'Failed', message: error.message }
            }));
        }
    };

    const handleDownloadResult = async (analysisType) => {
        const jobKey = analysisType;
        const job = analysisJobs[jobKey];
        if (!job || job.status !== 'Completed' || !job.jobId) {
            showAlert("Error", "Job is not complete or Job ID is missing.");
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/reporting/result/${job.jobId}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to get download link.");
            }
            
            const { downloadUrl } = await response.json();
            
            let fileName = `${job.type.replace('-', '_')}.docx`; // Default to docx for the new one
             if (job.type === 'lead-schedule') fileName = 'Lead_Schedule.xlsx';
             else if (job.type === 'report-input') fileName = 'Report_Input.xlsx';
             else if (job.type === 'labour-cost') fileName = 'LabourAnalysis.xlsx';
             else if (job.type === 'depreciation') fileName = 'DepreciationAnalysis.xlsx';
             else if (job.type === 'generate-report') fileName = 'Audit_Report.docx';


            saveAs(downloadUrl, fileName);

            setAnalysisJobs(prev => {
                const newJobs = { ...prev };
                delete newJobs[jobKey];
                return newJobs;
            });
            
            if (analysisType === 'lead-schedule') setLeadScheduleFileId('');
            else if (analysisType === 'report-input') setReportInputFileId('');
            else if (analysisType === 'labour-cost') {
                setLabourCostFile1Id('');
                setLabourCostFile2Id('');
                setLabourCostCompanyData1Id('');
                setLabourCostCompanyData2Id('');
            } else if (analysisType === 'depreciation') {
                setDepreciationFileId('');
                setDepreciationCompanyDataId('');
            } else if (analysisType === 'generate-report') {
                setGenerateReportFileId('');
            }

        } catch (error) {
            showAlert("Download Failed", error.message);
        }
    };

    const handleOpenDownloadModal = (item, itemType) => {
        setDownloadTarget({ item, itemType });
        setIsDownloadModalOpen(true);
    };
    
    const handleOpenUploadModal = (itemId, type) => {
        setUploadTarget({ id: itemId, type });
        setIsUploadModalOpen(true);
    };

    if (isLoading || !audit) {
        return <PageLayout title="Loading Audit..." user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><div className="p-6">Loading...</div></PageLayout>;
    }

    const uploadedFiles = audit.fileRequests?.filter(fr => fr.status !== 'Not Uploaded') || [];
    const uploadedCompanyData = audit.companyDataItems?.filter(cd => cd.status !== 'Not Uploaded') || [];
    
    const leadScheduleJob = analysisJobs['lead-schedule'];
    const reportInputJob = analysisJobs['report-input'];
    const labourCostJob = analysisJobs['labour-cost'];
    const depreciationJob = analysisJobs['depreciation'];
    const findingsJob = analysisJobs['generate-findings'];
    const reportJob = analysisJobs['generate-report'];

    return (
        <PageLayout title="Manage Audit" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <button onClick={() => navigate('/audits')} className="flex items-center text-sky-600 hover:underline"><ArrowLeft size={18} className="mr-1" /> Back to Audits List</button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Audit Items</h2>
                            <button onClick={() => setAddItemModalOpen(true)} className="flex items-center text-sm bg-sky-100 text-sky-700 px-3 py-1 rounded-md hover:bg-sky-200"><PlusCircle size={16} className="mr-2"/>Add Items</button>
                        </div>

                        <h3 className="font-semibold text-gray-700 mt-4">Requested Files</h3>
                        <ul className="space-y-2">{audit.fileRequests?.map(fr => (
                            <li key={fr.id} className="p-2 bg-gray-50 rounded">
                                <div className="flex justify-between items-center">
                                    <span>{fr.storedFile?.name || fr.fileName}</span>
                                    <div className="flex items-center space-x-2">
                                        <StatusIndicator isUploaded={fr.status !== 'Not Uploaded'} />
                                        {fr.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(fr, 'file')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
                                    </div>
                                </div>
                            </li>
                        ))}</ul>
                    </div>

                     {isRevenueVisible && (
                        <div className="bg-white p-6 rounded-lg shadow space-y-4">
                            <h2 className="text-xl font-bold">Revenue Checks</h2>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="p-2 text-left font-semibold">Month</th>
                                            <th className="p-2 text-left font-semibold">Revenue</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {revenueData.map((item, index) => (
                                            <tr key={index} className="border-t">
                                                <td className="p-2">{item.month}</td>
                                                <td className="p-2">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.revenue)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium">Request Revenue Certificates</button>
                            </div>
                        </div>
                    )}

                    {isSamplingVisible && (
                        <div className="bg-white p-6 rounded-lg shadow space-y-4">
                            <h2 className="text-xl font-bold">Sampling</h2>
                            <p className="text-sm text-gray-600">Sampling analysis section will be displayed here.</p>
                        </div>
                    )}
                    
                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                        <h2 className="text-xl font-bold">Analysis</h2>

                        {/* Lead Schedule Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <h3 className="font-semibold text-gray-700">Lead Schedule</h3>
                            <div className="flex items-center space-x-2">
                                <select
                                    value={leadScheduleFileId}
                                    onChange={e => setLeadScheduleFileId(e.target.value)}
                                    className="p-1 text-xs border rounded-md bg-white w-full"
                                    disabled={leadScheduleJob && leadScheduleJob.status !== 'Completed'}
                                >
                                    <option value="">Select General Ledger file...</option>
                                    {uploadedFiles.map(file => (
                                        <option key={file.id} value={file.id}>{file.storedFile?.name || file.fileName}</option>
                                    ))}
                                </select>
                                {leadScheduleJob?.status !== 'Completed' ? (
                                    <button
                                        onClick={() => handleRunAnalysis('lead-schedule')}
                                        disabled={!leadScheduleFileId || (leadScheduleJob && (leadScheduleJob.status === 'Running' || leadScheduleJob.status === 'Pending'))}
                                        className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                    >
                                        <Play size={14} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleDownloadResult('lead-schedule')}
                                        className="p-1.5 bg-sky-600 text-white rounded-md hover:bg-sky-700"
                                    >
                                        <Download size={14} />
                                    </button>
                                )}
                            </div>
                            {leadScheduleJob && leadScheduleJob.status !== 'Completed' && (
                                <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-sky-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${leadScheduleJob.progress || 0}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">{leadScheduleJob.message || '...'}</p>
                                </div>
                            )}
                            {leadScheduleJob?.status === 'Completed' && (
                                <div className="mt-2 text-xs text-green-700 font-semibold">Analysis complete. Ready to download.</div>
                            )}
                            {leadScheduleJob?.status === 'Failed' && (
                                <div className="mt-2 text-xs text-red-700 font-semibold">Analysis Failed: {leadScheduleJob.message}</div>
                            )}
                        </div>

                        {/* Report Input Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <h3 className="font-semibold text-gray-700">Report Input</h3>
                            <div className="flex items-center space-x-2">
                                <select
                                    value={reportInputFileId}
                                    onChange={e => setReportInputFileId(e.target.value)}
                                    className="p-1 text-xs border rounded-md bg-white w-full"
                                    disabled={reportInputJob && reportInputJob.status !== 'Completed'}
                                >
                                    <option value="">Select General Ledger file...</option>
                                     {uploadedFiles.map(file => (
                                        <option key={file.id} value={file.id}>{file.storedFile?.name || file.fileName}</option>
                                    ))}
                                </select>
                                {reportInputJob?.status !== 'Completed' ? (
                                    <button
                                        onClick={() => handleRunAnalysis('report-input')}
                                        disabled={!reportInputFileId || (reportInputJob && (reportInputJob.status === 'Running' || reportInputJob.status === 'Pending'))}
                                        className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                    >
                                        <Play size={14} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleDownloadResult('report-input')}
                                        className="p-1.5 bg-sky-600 text-white rounded-md hover:bg-sky-700"
                                    >
                                        <Download size={14} />
                                    </button>
                                )}
                            </div>
                            {reportInputJob && reportInputJob.status !== 'Completed' && (
                                <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-sky-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${reportInputJob.progress || 0}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">{reportInputJob.message || '...'}</p>
                                </div>
                            )}
                             {reportInputJob?.status === 'Completed' && (
                                <div className="mt-2 text-xs text-green-700 font-semibold">Analysis complete. Ready to download.</div>
                            )}
                            {reportInputJob?.status === 'Failed' && (
                                <div className="mt-2 text-xs text-red-700 font-semibold">Analysis Failed: {reportInputJob.message}</div>
                            )}
                        </div>
                        
                        {/* Labour Cost Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <h3 className="font-semibold text-gray-700">Labour Cost</h3>
                            <div className="grid grid-cols-2 gap-2">
                                <select value={labourCostFile1Id} onChange={e => setLabourCostFile1Id(e.target.value)} className="p-1 text-xs border rounded-md bg-white w-full"><option value="">Select Nationals Labour Cost...</option>{uploadedFiles.map(f => (<option key={f.id} value={f.id}>{f.storedFile?.name || f.fileName}</option>))}</select>
                                <select value={labourCostFile2Id} onChange={e => setLabourCostFile2Id(e.target.value)} className="p-1 text-xs border rounded-md bg-white w-full"><option value="">Select Expats Labour Cost...</option>{uploadedFiles.map(f => (<option key={f.id} value={f.id}>{f.storedFile?.name || f.fileName}</option>))}</select>
                                <select value={labourCostCompanyData1Id} onChange={e => setLabourCostCompanyData1Id(e.target.value)} className="p-1 text-xs border rounded-md bg-white w-full"><option value="">Select Allowed Nationals...</option>{uploadedCompanyData.map(f => (<option key={f.id} value={f.id}>{f.fileName}</option>))}</select>
                                <select value={labourCostCompanyData2Id} onChange={e => setLabourCostCompanyData2Id(e.target.value)} className="p-1 text-xs border rounded-md bg-white w-full"><option value="">Select Allowed Expats...</option>{uploadedCompanyData.map(f => (<option key={f.id} value={f.id}>{f.fileName}</option>))}</select>
                            </div>
                            <div className="flex justify-end mt-2">
                               {labourCostJob?.status !== 'Completed' ? (
                                    <button
                                        onClick={() => handleRunAnalysis('labour-cost')}
                                        disabled={!labourCostFile1Id || !labourCostFile2Id || !labourCostCompanyData1Id || !labourCostCompanyData2Id || (labourCostJob && (labourCostJob.status === 'Running' || labourCostJob.status === 'Pending'))}
                                        className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                    >
                                        <Play size={14} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleDownloadResult('labour-cost')}
                                        className="p-1.5 bg-sky-600 text-white rounded-md hover:bg-sky-700"
                                    >
                                        <Download size={14} />
                                    </button>
                                )}
                            </div>
                            {labourCostJob && labourCostJob.status !== 'Completed' && (
                                <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-sky-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${labourCostJob.progress || 0}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">{labourCostJob.message || '...'}</p>
                                </div>
                            )}
                             {labourCostJob?.status === 'Completed' && (
                                <div className="mt-2 text-xs text-green-700 font-semibold">Analysis complete. Ready to download.</div>
                            )}
                            {labourCostJob?.status === 'Failed' && (
                                <div className="mt-2 text-xs text-red-700 font-semibold">Analysis Failed: {labourCostJob.message}</div>
                            )}
                        </div>

                        {/* Depreciation Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <h3 className="font-semibold text-gray-700">Depreciation</h3>
                            <div className="grid grid-cols-2 gap-2">
                                <select value={depreciationFileId} onChange={e => setDepreciationFileId(e.target.value)} className="p-1 text-xs border rounded-md bg-white w-full"><option value="">Select Fleet Depreciation...</option>{uploadedFiles.map(f => (<option key={f.id} value={f.id}>{f.storedFile?.name || f.fileName}</option>))}</select>
                                <select value={depreciationCompanyDataId} onChange={e => setDepreciationCompanyDataId(e.target.value)} className="p-1 text-xs border rounded-md bg-white w-full"><option value="">Select Allowed Assets...</option>{uploadedCompanyData.map(f => (<option key={f.id} value={f.id}>{f.fileName}</option>))}</select>
                            </div>
                            <div className="flex justify-end mt-2">
                                {depreciationJob?.status !== 'Completed' ? (
                                    <button 
                                        onClick={() => handleRunAnalysis('depreciation')}
                                        disabled={!depreciationFileId || !depreciationCompanyDataId || (depreciationJob && (depreciationJob.status === 'Running' || depreciationJob.status === 'Pending'))}
                                        className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                    >
                                        <Play size={14} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleDownloadResult('depreciation')}
                                        className="p-1.5 bg-sky-600 text-white rounded-md hover:bg-sky-700"
                                    >
                                        <Download size={14} />
                                    </button>
                                )}
                            </div>
                             {depreciationJob && depreciationJob.status !== 'Completed' && (
                                <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-sky-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${depreciationJob.progress || 0}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">{depreciationJob.message || '...'}</p>
                                </div>
                            )}
                             {depreciationJob?.status === 'Completed' && (
                                <div className="mt-2 text-xs text-green-700 font-semibold">Analysis complete. Ready to download.</div>
                            )}
                            {depreciationJob?.status === 'Failed' && (
                                <div className="mt-2 text-xs text-red-700 font-semibold">Analysis Failed: {depreciationJob.message}</div>
                            )}
                        </div>
                        
                        {/* Revenue Checks Section */}
                        <div className="space-y-2 pt-4 border-t">
                             <h3 className="font-semibold text-gray-700">Revenue Checks</h3>
                             <div className="flex items-center space-x-2">
                                 <select
                                     value={revenueCheckFileId}
                                     onChange={e => setRevenueCheckFileId(e.target.value)}
                                     className="p-1 text-xs border rounded-md bg-white w-full"
                                 >
                                     <option value="">Select Pain/Gain Calculations...</option>
                                     {uploadedFiles.map(f => (<option key={f.id} value={f.id}>{f.storedFile?.name || f.fileName}</option>))}
                                 </select>
                                 <button
                                     onClick={() => handleRunAnalysis('revenue-check')}
                                     disabled={!revenueCheckFileId}
                                     className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                 >
                                     <Play size={14} />
                                 </button>
                             </div>
                         </div>
                        
                        {/* Generate Findings Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold text-gray-700">Generate Findings</h3>
                                <button 
                                    onClick={() => handleRunAnalysis('generate-findings')} 
                                    disabled={findingsJob && (findingsJob.status === 'Running' || findingsJob.status === 'Pending')}
                                    className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                >
                                    <Play size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Generate Report Section */}
                        <div className="space-y-2 pt-4 border-t">
                            <h3 className="font-semibold text-gray-700">Generate Report</h3>
                            <div className="flex items-center space-x-2">
                                <select
                                    value={generateReportFileId}
                                    onChange={e => setGenerateReportFileId(e.target.value)}
                                    className="p-1 text-xs border rounded-md bg-white w-full"
                                    disabled={reportJob && reportJob.status !== 'Completed'}
                                >
                                    <option value="">Select General Ledger...</option>
                                    {uploadedFiles.map(file => (
                                        <option key={file.id} value={file.id}>{file.storedFile?.name || file.fileName}</option>
                                    ))}
                                </select>
                                {reportJob?.status !== 'Completed' ? (
                                    <button 
                                        onClick={() => handleRunAnalysis('generate-report')} 
                                        disabled={!generateReportFileId || (reportJob && (reportJob.status === 'Running' || reportJob.status === 'Pending'))}
                                        className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                                    >
                                        <Play size={14} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleDownloadResult('generate-report')}
                                        className="p-1.5 bg-sky-600 text-white rounded-md hover:bg-sky-700"
                                    >
                                        <Download size={14} />
                                    </button>
                                )}
                            </div>
                            {reportJob && reportJob.status !== 'Completed' && (
                                <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-sky-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${reportJob.progress || 0}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">{reportJob.message || '...'}</p>
                                </div>
                            )}
                             {reportJob?.status === 'Completed' && (
                                <div className="mt-2 text-xs text-green-700 font-semibold">Analysis complete. Ready to download.</div>
                            )}
                            {reportJob?.status === 'Failed' && (
                                <div className="mt-2 text-xs text-red-700 font-semibold">Analysis Failed: {reportJob.message}</div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Company Data</h2>
                            <button onClick={() => setCompanyDataModalOpen(true)} className="flex items-center text-sm bg-sky-100 text-sky-700 px-3 py-1 rounded-md hover:bg-sky-200"><PlusCircle size={16} className="mr-2"/>Add Company Data</button>
                        </div>
                        <ul className="space-y-2">
                            {audit.companyDataItems && audit.companyDataItems.map(cd => (
                                <li key={cd.id} className="p-2 bg-gray-50 rounded">
                                    <div className="flex justify-between items-center">
                                        <span>{cd.fileName}</span>
                                        <div className="flex items-center space-x-2">
                                            <StatusIndicator isUploaded={cd.status !== 'Not Uploaded'} />
                                            <button onClick={() => handleOpenUploadModal(cd.id, 'companydata')} className={`flex items-center px-3 py-1.5 rounded-lg text-sm transition-colors ${cd.status !== 'Not Uploaded' ? 'bg-yellow-400 text-blue-800 hover:bg-yellow-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}>
                                                <UploadCloud size={16} className="mr-2"/>{cd.status !== 'Not Uploaded' ? 'Re-upload' : 'Upload'}
                                            </button>
                                            {cd.status !== 'Not Uploaded' && <button onClick={() => handleOpenDownloadModal(cd, 'companydata')} className="text-sky-600 hover:underline text-xs flex items-center"><Download size={14} className="mr-1"/>Download</button>}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
            <AddItemsModal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} audit={audit} onItemsAdded={fetchAudit} showAlert={showAlert} />
            <AddCompanyDataModal isOpen={isCompanyDataModalOpen} onClose={() => setCompanyDataModalOpen(false)} audit={audit} onAddSuccess={fetchAudit} />
            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                auditItemId={uploadTarget.id}
                itemType={uploadTarget.type}
                onUploadSuccess={fetchAudit}
                subcontractorYearId={audit?.subcontractorYearId}
                showAlert={showAlert}
            />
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


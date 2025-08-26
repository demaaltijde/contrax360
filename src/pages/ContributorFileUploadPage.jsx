// src/pages/ContributorFileUploadPage.jsx
import React, { useState, useEffect, useCallback, useContext, createContext } from 'react';
import { Upload, LogOut, Users, Building, Briefcase, ClipboardCheck, FileCheck, HardDrive, Layers, File as FileIcon, Bell, Plus, ArrowLeft, Download, UploadCloud, CheckCircle, Clock } from 'lucide-react';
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


const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};

const UploadModal = ({ isOpen, onClose, auditItemId, itemType, onUploadSuccess, subcontractorYearId, showAlert }) => {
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

const ProgressHeader = ({ total, completed }) => {
    const isComplete = total > 0 && total === completed;
    const cardColor = isComplete ? 'bg-green-100 border-green-500' : 'bg-orange-100 border-orange-500';
    const textColor = isComplete ? 'text-green-800' : 'text-orange-800';
    const Icon = isComplete ? CheckCircle : Clock;

    return (
        <div className={`border-l-4 p-4 rounded-r-lg ${cardColor}`}>
            <div className="flex">
                <div className="flex-shrink-0">
                    <Icon className={`h-5 w-5 ${textColor}`} />
                </div>
                <div className="ml-3">
                    <p className={`text-sm font-medium ${textColor}`}>
                        {completed} of {total} files uploaded
                    </p>
                </div>
            </div>
        </div>
    );
};

// --- Main Page Component ---
const ContributorFileUploadPageContent = ({ user, onLogout, userRole, navigate }) => {
    const [auditDetails, setAuditDetails] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadTarget, setUploadTarget] = useState({ id: null, type: '' });
    
    const auditId = window.location.pathname.split('/')[3];
    const authToken = localStorage.getItem('authToken');
    const { showAlert } = useAlert();

    const fetchDetails = useCallback(async () => {
        if (!auditId) { setIsLoading(false); return; }
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/contributor/audit-details/${auditId}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setAuditDetails(await response.json());
            else if (response.status === 401) onLogout();
        } catch (error) { console.error("Failed to fetch audit details:", error); } 
        finally { setIsLoading(false); }
    }, [auditId, authToken, onLogout]);

    useEffect(() => { fetchDetails(); }, [fetchDetails]);
    
    const handleOpenUploadModal = (itemId, type) => {
        setUploadTarget({ id: itemId, type });
        setIsUploadModalOpen(true);
    };
    
    const handleDownloadTemplate = async (storedFileId) => {
        if (!storedFileId) {
            showAlert("No Template", "This file request does not have an associated template.");
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/api/files/${storedFileId}/download-url`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (!response.ok) throw new Error("Could not get download link for the template.");
            const { downloadUrl } = await response.json();
            window.open(downloadUrl, '_blank');
        } catch (error) {
            showAlert("Download Error", error.message);
        }
    };

    const formatUploadDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleString('en-ZA', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };
    
    const auditCompletionStatus = {
        isDataComplete: auditDetails?.isDataComplete,
        areFilesComplete: auditDetails?.areFilesComplete,
        areSamplesComplete: auditDetails?.areSamplesComplete,
    };

    const totalFiles = auditDetails?.fileRequests?.length || 0;
    const completedFiles = auditDetails?.fileRequests?.filter(fr => fr.status !== 'Not Uploaded').length || 0;

     return (
        <PageLayout title="Requested Files" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate} auditCompletionStatus={auditCompletionStatus}>
            <div className="p-6 space-y-4 max-w-4xl mx-auto">
                {totalFiles > 1 && (
                    <ProgressHeader total={totalFiles} completed={completedFiles} />
                )}
                <p className="text-sm text-gray-600">Please upload the following requested files.</p>
                {isLoading ? (
                    <p>Loading requested files...</p>
                ) : auditDetails?.fileRequests?.length > 0 ? (
                    auditDetails.fileRequests.map(fr => {
                        const isUploaded = fr.status !== 'Not Uploaded';
                        return (
                            <div key={fr.id} className="bg-white p-4 rounded-lg shadow-sm">
                                <div className="flex justify-between items-center">
                                    <span className="font-medium text-gray-700">{fr.fileName}</span>
                                    <div className="flex items-center space-x-2">
                                        {fr.storedFileId && (
                                            <button onClick={() => handleDownloadTemplate(fr.storedFileId)} className="flex items-center bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-600 transition-colors">
                                                <Download size={16} className="mr-2"/>Download Template
                                            </button>
                                        )}
                                        <button onClick={() => handleOpenUploadModal(fr.id, 'file')} className={`flex items-center px-3 py-1.5 rounded-lg text-sm transition-colors ${isUploaded ? 'bg-yellow-400 text-blue-800 hover:bg-yellow-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}>
                                            <Upload size={16} className="mr-2"/>{isUploaded ? 'Re-upload' : 'Upload'}
                                        </button>
                                    </div>
                                </div>
                                {isUploaded && (
                                    <div className="mt-2 pt-2 border-t border-gray-200 flex items-center text-xs text-green-700">
                                        <CheckCircle size={14} className="mr-2"/>
                                        <span>Uploaded by {fr.uploadedByUser?.firstName} {fr.uploadedByUser?.lastName} on {formatUploadDate(fr.completedAt)}</span>
                                    </div>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center p-8 bg-white rounded-lg shadow-sm">
                         <p className="text-gray-500">No files have been requested for this audit.</p>
                    </div>
                )}
            </div>
            <UploadModal 
                isOpen={isUploadModalOpen} 
                onClose={() => setIsUploadModalOpen(false)} 
                auditItemId={uploadTarget.id}
                itemType={uploadTarget.type}
                onUploadSuccess={fetchDetails}
                subcontractorYearId={auditDetails?.subcontractorYearId}
                showAlert={showAlert}
            />
        </PageLayout>
    );
};

const ContributorFileUploadPage = (props) => (
    <AlertProvider>
        <ContributorFileUploadPageContent {...props} />
    </AlertProvider>
);

export default ContributorFileUploadPage;

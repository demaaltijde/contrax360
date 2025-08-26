// src/pages/FilesPage.jsx
import React, { useState, useEffect, useCallback, useContext, createContext } from 'react';
import { PlusCircle, Download, Edit, Trash2, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck, FileCheck, BookCopy, UploadCloud } from 'lucide-react';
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


// =================================================================================
// Layout & Helper Components
// =================================================================================
const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};

// --- Page Specific Components ---
const FileFormModal = ({ isOpen, onClose, onSave, editingFile, showAlert }) => {
    const [name, setName] = useState('');
    const [file, setFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        if (isOpen) {
            setName(editingFile ? editingFile.name : '');
            setFile(null);
        }
    }, [isOpen, editingFile]);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!editingFile && !file) {
            showAlert("File Required", "Please select a file to upload.");
            return;
        }
        setIsSubmitting(true);
        try {
            let s3ObjectKey = editingFile?.s3ObjectKey || '';

            if (file) {
                const presignedUrlResponse = await fetch(`${API_BASE_URL}/api/uploads/generate-presigned-url`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                    body: JSON.stringify({ fileName: file.name, itemType: 'global', subcontractorYearId: 0 })
                });
                if (!presignedUrlResponse.ok) throw new Error("Could not get upload URL.");
                const { uploadUrl, objectKey } = await presignedUrlResponse.json();
                s3ObjectKey = objectKey;

                const s3Response = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
                if (!s3Response.ok) throw new Error("Failed to upload file to S3.");
            }
            
            await onSave({ id: editingFile?.id, name, s3ObjectKey });
            onClose();

        } catch (error) {
            showAlert("Save Failed", error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">{editingFile ? 'Edit' : 'Add'} File</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block font-medium mb-1">File Name</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded-md" required />
                </div>
                <div>
                    <label className="block font-medium mb-1">{editingFile ? 'Re-upload File (Optional)' : 'Upload File'}</label>
                    <input type="file" onChange={handleFileChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"/>
                </div>
                <div className="mt-6 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Saving...' : 'Save'}</button>
                </div>
            </form>
        </Modal>
    );
};

const FilesPageContent = ({ user, onLogout, userRole, navigate }) => {
    const [files, setFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFile, setEditingFile] = useState(null);
    const authToken = localStorage.getItem('authToken');
    const { showAlert } = useAlert();

    const fetchFiles = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/files`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setFiles(await response.json());
            else if (response.status === 401) onLogout();
        } catch (error) {
            showAlert("Error", "Could not fetch files.");
        } finally {
            setIsLoading(false);
        }
    }, [authToken, onLogout, showAlert]);

    useEffect(() => { fetchFiles(); }, [fetchFiles]);
    
    const handleOpenModal = (file = null) => {
        setEditingFile(file);
        setIsModalOpen(true);
    };

    const handleSaveFile = async (fileData) => {
        const url = fileData.id ? `${API_BASE_URL}/api/files/${fileData.id}` : `${API_BASE_URL}/api/files`;
        const method = fileData.id ? 'PUT' : 'POST';
        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(fileData)
            });
            if (!response.ok) throw new Error(`Failed to ${fileData.id ? 'update' : 'create'} file.`);
            showAlert("Success", `File ${fileData.id ? 'updated' : 'added'} successfully.`);
            fetchFiles();
        } catch (error) {
            showAlert("Error", error.message);
        }
    };

    const handleDeleteFile = async (fileId) => {
        if (window.confirm("Are you sure you want to delete this file permanently?")) {
            try {
                const response = await fetch(`${API_BASE_URL}/api/files/${fileId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` } });
                if (!response.ok) throw new Error("Failed to delete file.");
                showAlert("Success", "File deleted successfully.");
                fetchFiles();
            } catch (error) {
                showAlert("Error", error.message);
            }
        }
    };

    const handleDownload = async (fileId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/files/${fileId}/download-url`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (!response.ok) throw new Error("Could not get download link.");
            const { downloadUrl } = await response.json();
            window.open(downloadUrl, '_blank');
        } catch (error) {
            showAlert("Download Error", error.message);
        }
    };

    const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-ZA');

    return (
        <PageLayout title="Global File Management" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Files</h1>
                    <button onClick={() => handleOpenModal()} className="flex items-center bg-sky-600 text-white px-4 py-2 rounded-lg text-sm">
                        <PlusCircle size={18} className="mr-2" />Add a File
                    </button>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">File Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Created</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created By</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr><td colSpan="4" className="text-center p-4">Loading files...</td></tr>
                                ) : files.map(file => (
                                    <tr key={file.id}>
                                        <td className="px-6 py-4 font-medium">{file.name}</td>
                                        <td className="px-6 py-4">{formatDate(file.createdAt)}</td>
                                        <td className="px-6 py-4">{file.createdBy}</td>
                                        <td className="px-6 py-4 space-x-2 flex items-center">
                                            <button onClick={() => handleDownload(file.id)} className="p-1 text-green-600" title="Download"><Download size={16} /></button>
                                            <button onClick={() => handleOpenModal(file)} className="p-1 text-blue-600" title="Edit"><Edit size={16} /></button>
                                            <button onClick={() => handleDeleteFile(file.id)} className="p-1 text-red-600" title="Delete"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <FileFormModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveFile}
                editingFile={editingFile}
                showAlert={showAlert}
            />
        </PageLayout>
    );
};

const FilesPage = (props) => (
    <AlertProvider>
        <FilesPageContent {...props} />
    </AlertProvider>
);

export default FilesPage;

// src/pages/DefaultAuditProcessPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { PlusCircle, Edit, Trash2, Eye, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck, FileCheck, BookCopy } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const API_BASE_URL = 'http://localhost:5005';

// =================================================================================
// Layout & Helper Components
// =================================================================================

const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-4xl relative" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-700 rounded-full p-1 leading-none text-2xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};

// --- Page Specific Components ---
const SheetPreviewModal = ({ isOpen, onClose, sheet }) => {
    if (!isOpen || !sheet) return null;

    // The backend now provides the columns sorted by DisplayOrder, so we can use them directly.
    const orderedColumns = sheet.columns;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Preview: {sheet.name}</h2>
            <div className="max-h-[70vh] overflow-auto">
                <table className="min-w-full border-collapse border border-gray-300">
                    <thead>
                        <tr className="bg-gray-100">
                            {orderedColumns.map(col => <th key={col.id || col.name} className="border border-gray-300 p-2 font-semibold">{col.name}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {sheet.rows.map(row => (
                            <tr key={row.id}>
                                {orderedColumns.map((col, index) => (
                                    <td key={col.id || col.name} className="border border-gray-300 p-2 h-10">
                                        {index === 0 && row.name !== '** Empty Row **' ? row.name : ''}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Modal>
    );
};

const DefaultAuditProcessPage = ({ user, onLogout, userRole, navigate }) => {
    const [processes, setProcesses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [sheetToPreview, setSheetToPreview] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const authToken = localStorage.getItem('authToken');

    const fetchProcesses = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/defaultauditprocesses`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setProcesses(await response.json());
            else if (response.status === 401) onLogout();
        } catch (error) { 
            console.error("Failed to fetch default processes:", error); 
        } finally {
            setIsLoading(false);
        }
    }, [authToken, onLogout]);

    useEffect(() => { fetchProcesses(); }, [fetchProcesses]);

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure? This template will be permanently deleted.")) {
            try {
                const response = await fetch(`${API_BASE_URL}/api/defaultauditprocesses/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.ok) fetchProcesses();
                else alert("Failed to delete process template.");
            } catch (error) { alert(error.message); }
        }
    };

    const handlePreviewSheet = (sheet) => {
        setSheetToPreview(sheet);
        setIsModalOpen(true);
    };

    return (
        <PageLayout title="Default Audit Processes" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Process Templates</h1>
                    <button onClick={() => navigate('/default-audit-processes/create')} className="flex items-center bg-sky-600 text-white px-4 py-2 rounded-lg text-sm">
                        <PlusCircle size={18} className="mr-2" />Create New Template
                    </button>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    {isLoading ? <p>Loading templates...</p> : (
                        <div className="space-y-4">
                            {processes.map(process => (
                                <div key={process.id} className="border rounded-lg p-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-bold">{process.name}</h3>
                                        <div className="space-x-2">
                                            <button onClick={() => navigate(`/default-audit-processes/edit/${process.id}`)} className="text-blue-600 hover:text-blue-800"><Edit size={16}/></button>
                                            <button onClick={() => handleDelete(process.id)} className="text-red-600 hover:text-red-800"><Trash2 size={16}/></button>
                                        </div>
                                    </div>
                                    <ul className="mt-2 text-sm space-y-1">
                                        {process.sheets.map(sheet => (
                                            <li key={sheet.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                <span>{sheet.name}</span>
                                                <button onClick={() => handlePreviewSheet(sheet)} className="text-green-600 hover:text-green-800"><Eye size={16}/></button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <SheetPreviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} sheet={sheetToPreview} />
        </PageLayout>
    );
};

export default DefaultAuditProcessPage;
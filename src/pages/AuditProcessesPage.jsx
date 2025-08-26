import React, { useState, useEffect, useCallback } from 'react';
import { PlusCircle, Edit, Trash2, Eye, LogOut, Bell, Plus, Users, Building, Briefcase, ClipboardCheck} from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const API_BASE_URL = 'http://localhost:5005';

const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}>
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-4xl relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-700 rounded-full p-1 leading-none text-2xl hover:bg-gray-800">&times;</button>
                {children}
            </div>
        </div>
    );
};
// =================================================================================
// Audit Processes Page
// =================================================================================

const SheetPreviewModal = ({ isOpen, onClose, sheet }) => {
    if (!isOpen || !sheet) return null;

    // The backend now sorts by DisplayOrder, so we can use the array directly.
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

const AuditProcessesPage = ({ user, onLogout, userRole, navigate }) => {
    const [subcontractors, setSubcontractors] = useState([]);
    const [subcontractorYears, setSubcontractorYears] = useState([]);
    const [auditProcesses, setAuditProcesses] = useState([]);
    const [selectedSub, setSelectedSub] = useState(() => sessionStorage.getItem('audit_selectedSub') || '');
    const [selectedSubYear, setSelectedSubYear] = useState(() => sessionStorage.getItem('audit_selectedSubYear') || '');
    const [selectedProcess, setSelectedProcess] = useState('');
    const [sheets, setSheets] = useState([]);
    const [sheetToPreview, setSheetToPreview] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const authToken = localStorage.getItem('authToken');

    const handleSubcontractorChange = (id) => {
        setSelectedSub(id);
        sessionStorage.setItem('audit_selectedSub', id);
        setSelectedSubYear('');
        sessionStorage.removeItem('audit_selectedSubYear');
        setSelectedProcess('');
    };

    const handleSubYearChange = (id) => {
        setSelectedSubYear(id);
        sessionStorage.setItem('audit_selectedSubYear', id);
        setSelectedProcess('');
    };
    
    const fetchData = useCallback(async (endpoint, setter) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setter(await response.json());
            else if (response.status === 401) onLogout();
        } catch (error) { console.error("Fetch error:", error); }
    }, [authToken, onLogout]);

    useEffect(() => { fetchData('/api/subcontractors', setSubcontractors); }, [fetchData]);
    
    useEffect(() => {
        if (!selectedSub) { setSubcontractorYears([]); setAuditProcesses([]); return; }
        const fetchSubYears = async () => {
            const response = await fetch(`${API_BASE_URL}/api/subcontractors/year`, { headers: { 'Authorization': `Bearer ${authToken}` }});
            if (response.ok) {
                const allYears = await response.json();
                const sub = subcontractors.find(s => s.id === parseInt(selectedSub));
                setSubcontractorYears(allYears.filter(y => y.subcontractorName === sub?.name));
            }
        };
        fetchSubYears();
    }, [selectedSub, authToken, subcontractors]);

    const fetchAuditProcesses = useCallback(async () => {
        if (!selectedSubYear) { setAuditProcesses([]); return; }
        await fetchData(`/api/auditprocesses?subcontractorYearId=${selectedSubYear}`, setAuditProcesses);
    }, [selectedSubYear, fetchData]);

    useEffect(() => {
        fetchAuditProcesses();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchAuditProcesses();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchAuditProcesses]);
    
     useEffect(() => {
        const process = auditProcesses.find(p => p.id === parseInt(selectedProcess));
        setSheets(process ? process.sheets : []);
    }, [selectedProcess, auditProcesses]);

    const handleAddProcessClick = () => {
        if (!selectedSubYear) { alert("Please select a Subcontractor and a Year first."); return; }
        navigate(`/audit-processes/create?subcontractorYearId=${selectedSubYear}`);
    };

    const handleEditSheet = (sheetId) => {
        navigate(`/audit-processes/sheet/edit/${sheetId}?subcontractorYearId=${selectedSubYear}`);
    };

    const handleDeleteSheet = async (sheetId) => {
        if (window.confirm("Are you sure you want to delete this sheet?")) {
            try {
                const response = await fetch(`${API_BASE_URL}/api/auditprocesses/sheet/${sheetId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });
                if (response.status === 401) { onLogout(); return; }
                if (!response.ok) throw new Error("Failed to delete sheet.");
                fetchAuditProcesses();
            } catch (error) { alert(error.message); }
        }
    };

    const handlePreviewSheet = (sheet) => {
        setSheetToPreview(sheet);
        setIsModalOpen(true);
    };

    return (
        <PageLayout title="Audit Processes" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-bold mb-4">Select an Audit Process</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select value={selectedSub} onChange={(e) => handleSubcontractorChange(e.target.value)} className="p-2 border rounded-md w-full bg-white"><option value="">Select Subcontractor...</option>{subcontractors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                        <select value={selectedSubYear} onChange={(e) => handleSubYearChange(e.target.value)} className="p-2 border rounded-md w-full bg-white" disabled={!selectedSub}><option value="">Select Year Assignment...</option>{subcontractorYears.map(sy => <option key={sy.id} value={sy.id}>{sy.companyName} / {sy.mineName} / {sy.yearName}</option>)}</select>
                        <select value={selectedProcess} onChange={(e) => setSelectedProcess(e.target.value)} className="p-2 border rounded-md w-full bg-white" disabled={!selectedSubYear}><option value="">Select Process...</option>{auditProcesses.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                    </div>
                    <div className="mt-4"><button onClick={handleAddProcessClick} className="flex items-center bg-sky-600 text-white px-4 py-2 rounded-lg text-sm disabled:bg-sky-300" disabled={!selectedSubYear}><PlusCircle size={18} className="mr-2" />Add Audit Process</button></div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold mb-2">Sheets for "{auditProcesses.find(p => p.id === parseInt(selectedProcess))?.name || 'Selected Process'}"</h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-sm font-medium">Sheet Name</th><th className="px-6 py-3 text-left">Rows</th><th className="px-6 py-3 text-left">Columns</th><th className="px-6 py-3 text-left">Actions</th></tr></thead>
                            <tbody className="bg-white divide-y divide-gray-200">{sheets.map(sheet => (<tr key={sheet.id}><td className="px-6 py-4">{sheet.name}</td><td className="px-6 py-4">{sheet.rows.length}</td><td className="px-6 py-4">{sheet.columns.length}</td><td className="px-6 py-4 space-x-2"><button onClick={() => handlePreviewSheet(sheet)} className="text-green-600"><Eye size={16}/></button><button onClick={() => handleEditSheet(sheet.id)} className="text-blue-600"><Edit size={16}/></button><button onClick={() => handleDeleteSheet(sheet.id)} className="text-red-600"><Trash2 size={16}/></button></td></tr>))}</tbody>
                        </table>
                    </div>
                </div>
            </div>
            <SheetPreviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} sheet={sheetToPreview} />
        </PageLayout>
    );
};

export default AuditProcessesPage;

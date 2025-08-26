// src/pages/EditAuditSheetPage.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowLeft, Plus, Trash2, ArrowUp, ArrowDown, Edit, Save, LogOut, Bell, Users, Building, Briefcase, ClipboardCheck, ArrowRight } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const API_BASE_URL = 'http://localhost:5005';

const EditableRow = ({ item, onUpdate, onDelete, onMoveUp, onMoveDown }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [text, setText] = useState(item.name);
    const handleSave = () => { onUpdate(item.id, text); setIsEditing(false); };
    return (
        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            {isEditing ? <input type="text" value={text} onChange={e => setText(e.target.value)} className="p-1 border rounded flex-grow" /> : <span className="flex-grow">{item.name}</span>}
            <div className="flex items-center space-x-2">
                {isEditing ? <button onClick={handleSave}><Save size={16} className="text-green-600"/></button> : <button onClick={() => setIsEditing(true)}><Edit size={16} className="text-blue-600"/></button>}
                <button onClick={() => onMoveUp(item.id)}><ArrowUp size={16}/></button>
                <button onClick={() => onMoveDown(item.id)}><ArrowDown size={16}/></button>
                <button onClick={() => onDelete(item.id)}><Trash2 size={16} className="text-red-600"/></button>
            </div>
        </div>
    );
};

// --- Main Page Component ---
const EditAuditSheetPage = ({ user, onLogout, userRole, navigate }) => {
    const [sheet, setSheet] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [subcontractorYearDetails, setSubcontractorYearDetails] = useState(null);
    
    // Form state
    const [sheetName, setSheetName] = useState('');
    const [repeatMonths, setRepeatMonths] = useState(false);
    const [rows, setRows] = useState([]);
    const [columns, setColumns] = useState([]);
    const [newRowName, setNewRowName] = useState('');
    const [newColumnName, setNewColumnName] = useState('');

    const authToken = localStorage.getItem('authToken');
    const sheetId = window.location.pathname.split('/').pop();
    const subcontractorYearId = new URLSearchParams(window.location.search).get('subcontractorYearId');

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [sheetResponse, subYearResponse] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/auditprocesses/sheet/${sheetId}`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                    fetch(`${API_BASE_URL}/api/subcontractors/year/${subcontractorYearId}`, { headers: { 'Authorization': `Bearer ${authToken}` } })
                ]);
                if (sheetResponse.status === 401 || subYearResponse.status === 401) { onLogout(); return; }
                if (!sheetResponse.ok || !subYearResponse.ok) throw new Error("Failed to fetch initial data.");
                
                const sheetData = await sheetResponse.json();
                const subYearData = await subYearResponse.json();
                
                setSheet(sheetData);
                setSubcontractorYearDetails(subYearData);
                
                setSheetName(sheetData.name);
                setRepeatMonths(sheetData.repeatForEachMonth);
                setRows(sheetData.rows.sort((a,b) => a.displayOrder - b.displayOrder));
                setColumns(sheetData.columns.sort((a,b) => a.displayOrder - b.displayOrder));
            } catch (err) { setError(err.message); } 
            finally { setIsLoading(false); }
        };
        if (sheetId && subcontractorYearId) fetchInitialData();
    }, [sheetId, subcontractorYearId, authToken, onLogout]);
    
    useEffect(() => {
        if (repeatMonths) {
            setSheetName('Repeat_for_each_month');
        } else if (sheet) {
            setSheetName(sheet.name === 'Repeat_for_each_month' ? '' : sheet.name);
        }
    }, [repeatMonths, sheet]);

    const handleAddRow = () => { if (!newRowName.trim()) return; setRows([...rows, { id: Date.now(), name: newRowName.trim(), displayOrder: rows.length }]); setNewRowName(''); };
    const handleAddEmptyRow = () => { setRows([...rows, { id: Date.now(), name: '** Empty Row **', displayOrder: rows.length }]); };
    const handleUpdateRow = (id, newName) => { setRows(rows.map(row => row.id === id ? { ...row, name: newName } : row)); };
    const handleDeleteRow = (id) => { setRows(rows.filter(row => row.id !== id)); };
    const moveRow = (id, direction) => {
        const index = rows.findIndex(row => row.id === id);
        if ((direction === -1 && index === 0) || (direction === 1 && index === rows.length - 1)) return;
        const newRows = [...rows];
        const item = newRows.splice(index, 1)[0];
        newRows.splice(index + direction, 0, item);
        setRows(newRows.map((row, i) => ({ ...row, displayOrder: i })));
    };
    
    const handleAddColumn = () => { if (!newColumnName.trim()) return; setColumns([...columns, { id: Date.now(), name: newColumnName.trim(), columnType: 'Custom', displayOrder: columns.length }]); setNewColumnName(''); };
    const handleDeleteColumn = (id) => { setColumns(columns.filter(c => c.id !== id)); };
    const moveColumn = (id, direction) => {
        const index = columns.findIndex(col => col.id === id);
        if ((direction === -1 && index === 0) || (direction === 1 && index >= columns.length - 1)) return;
        const newCols = [...columns];
        const item = newCols.splice(index, 1)[0];
        newCols.splice(index + direction, 0, item);
        setColumns(newCols.map((col, i) => ({ ...col, displayOrder: i })));
    };
    
    const handleUpdateSheet = async () => {
        const payload = {
            id: sheet.id,
            auditProcessId: sheet.auditProcessId,
            name: repeatMonths ? 'Repeat_for_each_month' : sheetName,
            repeatForEachMonth: repeatMonths,
            rows: rows.map((r, i) => ({ ...r, id: r.id > 1_000_000_000_000 ? 0 : r.id, displayOrder: i })),
            columns: columns.map((c, i) => ({...c, id: String(c.id).startsWith('col-') || String(c.id).startsWith('month-') ? 0 : (c.id > 1_000_000_000_000 ? 0 : c.id), displayOrder: i }))
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/auditprocesses/sheet/${sheet.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                alert("Sheet updated successfully!");
                navigate('/audit-processes');
            } else { throw new Error("Failed to update sheet."); }
        } catch (err) { alert(err.message); }
    };
    
    if (isLoading) return <PageLayout title="Loading..." user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><p className="p-6">Loading sheet data...</p></PageLayout>;
    if (error) return <PageLayout title="Error" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><p className="p-6 text-red-500">{error}</p></PageLayout>;

    return (
        <PageLayout title={`Edit Sheet`} user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6">
                <button onClick={() => navigate('/audit-processes')} className="flex items-center mb-4 text-sky-600 hover:underline">
                    <ArrowLeft size={18} className="mr-1" />
                    Back to Audit Processes
                </button>
                <div className="bg-white p-6 rounded-lg shadow space-y-4">
                    <h3 className="text-xl font-bold border-b pb-2">Sheet Editor</h3>
                    <div>
                        <label className="block font-medium mb-1">Sheet Name</label>
                        <input type="text" value={sheetName} onChange={e => setSheetName(e.target.value)} disabled={repeatMonths} placeholder="e.g., Vehicle Inspection" className="w-full p-2 border rounded-md disabled:bg-gray-100"/>
                        <div className="flex items-center mt-2"><input type="checkbox" id="repeat" checked={repeatMonths} onChange={e => setRepeatMonths(e.target.checked)} className="h-4 w-4 rounded"/><label htmlFor="repeat" className="ml-2 text-sm">Repeat for each month of the year</label></div>
                    </div>
                    <div>
                         <label className="block font-medium mb-1">Rows</label>
                         <div className="flex gap-2"><input type="text" value={newRowName} onChange={e => setNewRowName(e.target.value)} placeholder="Enter row name..." className="flex-grow p-2 border rounded-md"/><button onClick={handleAddRow} className="px-4 py-2 bg-gray-200 rounded-md text-sm font-medium">Add Row</button></div>
                         <button onClick={handleAddEmptyRow} className="text-sm text-sky-600 mt-1">Add Empty Row</button>
                         <div className="mt-2 space-y-1 max-h-60 overflow-y-auto p-1 border rounded-md">{rows.map(row => <EditableRow key={row.id} item={row} onUpdate={handleUpdateRow} onDelete={handleDeleteRow} onMoveUp={(id) => moveRow(id, -1)} onMoveDown={(id) => moveRow(id, 1)} />)}</div>
                    </div>
                    <div>
                        <label className="block font-medium mb-1">Columns</label>
                         <p className="text-xs text-gray-500 mb-2">Months of the year are determined by the selected Subcontractor Year and cannot be toggled here.</p>
                        <div className="flex gap-2 mt-2"><input type="text" value={newColumnName} onChange={e => setNewColumnName(e.target.value)} placeholder="Add custom column..." className="flex-grow p-2 border rounded-md"/><button onClick={handleAddColumn} className="px-4 py-2 bg-gray-200 rounded-md text-sm font-medium">Add Column</button></div>
                        <div className="mt-2 border rounded-md p-2 space-x-2 flex flex-wrap gap-y-2">
                            {columns.map(col => (
                                <div key={col.id} className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
                                    <span>{col.name}</span>
                                    {col.columnType === 'Custom' && <button onClick={() => handleDeleteColumn(col.id)} className="ml-2 text-red-500 hover:text-red-700">&times;</button>}
                                    <button onClick={() => moveColumn(col.id, -1)} className="ml-2"><ArrowLeft size={14}/></button>
                                    <button onClick={() => moveColumn(col.id, 1)} className=""><ArrowRight size={14}/></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                 <div className="text-right mt-6">
                    <button onClick={handleUpdateSheet} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Save Changes</button>
                </div>
            </div>
        </PageLayout>
    );
};

export default EditAuditSheetPage;
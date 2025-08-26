// src/pages/EditDefaultAuditProcessPage.jsx
import React, { useState, useEffect, useMemo , useCallback} from 'react';
import { ArrowLeft, Plus, Trash2, ArrowUp, ArrowDown, Edit, Save, LogOut, Bell, Users, Building, Briefcase, ClipboardCheck, FileCheck, ArrowRight, BookCopy } from 'lucide-react';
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

// --- Sheet Editor Component ---
const SheetEditor = ({ initialSheet, onUpdate, onDelete }) => {
    const [sheetName, setSheetName] = useState(initialSheet.name);
    const [repeatMonths, setRepeatMonths] = useState(initialSheet.repeatForEachMonth);
    const [rows, setRows] = useState(initialSheet.rows.sort((a,b) => a.displayOrder - b.displayOrder));
    const [columns, setColumns] = useState(initialSheet.columns.sort((a,b) => a.displayOrder - b.displayOrder));
    const [newRowName, setNewRowName] = useState('');
    const [newColumnName, setNewColumnName] = useState('');
    
    const includeDescription = useMemo(() => columns.some(c => c.columnType === 'Description'), [columns]);
    const includeMonths = useMemo(() => columns.some(c => c.columnType === 'Month'), [columns]);

    useEffect(() => {
        onUpdate({ ...initialSheet, name: sheetName, repeatForEachMonth: repeatMonths, rows, columns });
    }, [sheetName, repeatMonths, rows, columns]);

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
    
    const handleToggleDescription = (checked) => {
        if (checked) {
            setColumns([{ id: 'col-desc', name: 'Description', columnType: 'Description', displayOrder: -1 }, ...columns].sort((a,b) => a.displayOrder - b.displayOrder));
        } else {
            setColumns(columns.filter(c => c.columnType !== 'Description'));
        }
    };

    const handleToggleMonths = (checked) => {
        if (checked) {
            const monthHeaders = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const monthCols = monthHeaders.map((month, i) => ({ id: `month-${month}`, name: month, columnType: 'Month', displayOrder: columns.length + i }));
            setColumns([...columns, ...monthCols]);
        } else {
            setColumns(columns.filter(c => c.columnType !== 'Month'));
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow space-y-4 border-2 border-sky-200">
            <div className="flex justify-between items-center border-b pb-2">
                <h3 className="text-xl font-bold">Sheet Editor</h3>
                <button onClick={onDelete} className="text-red-500 hover:text-red-700"><Trash2 size={18}/></button>
            </div>
            <div>
                <label className="block font-medium mb-1">Sheet Name</label>
                <input type="text" value={sheetName} onChange={e => setSheetName(e.target.value)} disabled={repeatMonths} placeholder="e.g., Vehicle Inspection" className="w-full p-2 border rounded-md disabled:bg-gray-100"/>
                <div className="flex items-center mt-2"><input type="checkbox" id={`repeat-${initialSheet.id}`} checked={repeatMonths} onChange={e => setRepeatMonths(e.target.checked)} className="h-4 w-4 rounded"/><label htmlFor={`repeat-${initialSheet.id}`} className="ml-2 text-sm">Repeat for each month of the year</label></div>
            </div>
            <div>
                 <label className="block font-medium mb-1">Rows</label>
                 <div className="flex gap-2"><input type="text" value={newRowName} onChange={e => setNewRowName(e.target.value)} placeholder="Enter row name..." className="flex-grow p-2 border rounded-md"/><button onClick={handleAddRow} className="px-4 py-2 bg-gray-200 rounded-md text-sm font-medium">Add Row</button></div>
                 <button onClick={handleAddEmptyRow} className="text-sm text-sky-600 mt-1">Add Empty Row</button>
                 <div className="mt-2 space-y-1 max-h-60 overflow-y-auto p-1 border rounded-md">{rows.map(row => <EditableRow key={row.id} item={row} onUpdate={handleUpdateRow} onDelete={handleDeleteRow} onMoveUp={(id) => moveRow(id, -1)} onMoveDown={(id) => moveRow(id, 1)} />)}</div>
            </div>
            <div>
                <label className="block font-medium mb-1">Columns</label>
                 <div className="flex items-center"><input type="checkbox" id={`desc-${initialSheet.id}`} checked={includeDescription} onChange={e => handleToggleDescription(e.target.checked)} disabled={repeatMonths} className="h-4 w-4"/><label htmlFor={`desc-${initialSheet.id}`} className="ml-2 text-sm">Description</label></div>
                <div className="flex items-center mt-1"><input type="checkbox" id={`months-${initialSheet.id}`} checked={includeMonths} onChange={e => handleToggleMonths(e.target.checked)} className="h-4 w-4"/><label htmlFor={`months-${initialSheet.id}`} className="ml-2 text-sm">Months of the year (Generic)</label></div>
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
    );
};


// --- Main Page Component ---
const EditDefaultAuditProcessPage = ({ user, onLogout, userRole, navigate }) => {
    const [process, setProcess] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [processName, setProcessName] = useState('');
    const [sheets, setSheets] = useState([]);
    
    const authToken = localStorage.getItem('authToken');
    const processId = window.location.pathname.split('/').pop();

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/defaultauditprocesses/${processId}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.status === 401) { onLogout(); return; }
                if (!response.ok) throw new Error("Failed to fetch process template.");
                
                const data = await response.json();
                setProcess(data);
                setProcessName(data.name);
                setSheets(data.sheets);
            } catch (err) { setError(err.message); } 
            finally { setIsLoading(false); }
        };
        if (processId) fetchInitialData();
    }, [processId, authToken, onLogout]);
    
    const handleSheetUpdate = useCallback((updatedSheet) => {
        setSheets(currentSheets => 
            currentSheets.map(s => s.id === updatedSheet.id ? updatedSheet : s)
        );
    }, []);

    const handleDeleteSheet = (sheetId) => {
        setSheets(currentSheets => currentSheets.filter(s => s.id !== sheetId));
    };

    const handleUpdateProcess = async () => {
        if (!processName.trim()) { alert("Process name cannot be empty."); return; }
        
        const payload = {
            id: process.id,
            name: processName,
            sheets: sheets.map(s => {
                const { id, ...sheetData } = s;
                return {
                    ...sheetData,
                    id: s.id > 1_000_000_000_000 ? 0 : s.id,
                    rows: s.rows.map((r, i) => ({ ...r, id: r.id > 1_000_000_000_000 ? 0 : r.id, displayOrder: i })),
                    columns: s.columns.map((c, i) => ({...c, id: String(c.id).startsWith('col-') || String(c.id).startsWith('month-') ? 0 : (c.id > 1_000_000_000_000 ? 0 : c.id), displayOrder: i }))
                };
            })
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/defaultauditprocesses/${process.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                alert("Template updated successfully!");
                navigate('/default-audit-processes');
            } else {
                throw new Error("Failed to update template.");
            }
        } catch (err) {
            alert(err.message);
        }
    };
    
    if (isLoading) return <PageLayout title="Loading..." user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><p className="p-6">Loading template data...</p></PageLayout>;
    if (error) return <PageLayout title="Error" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}><p className="p-6 text-red-500">{error}</p></PageLayout>;

    return (
        <PageLayout title={`Edit Template`} user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6">
                <button onClick={() => navigate('/default-audit-processes')} className="flex items-center mb-4 text-sky-600 hover:underline">
                    <ArrowLeft size={18} className="mr-1" />
                    Back to Default Processes
                </button>
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                         <label className="block text-lg font-bold text-gray-800 mb-2">Template Name</label>
                         <input type="text" value={processName} onChange={e => setProcessName(e.target.value)} className="w-full p-2 border rounded-md" />
                    </div>
                    
                    {sheets.map((sheet) => (
                        <SheetEditor 
                            key={sheet.id} 
                            initialSheet={sheet} 
                            onUpdate={handleSheetUpdate}
                            onDelete={() => handleDeleteSheet(sheet.id)}
                        />
                    ))}

                    <div className="text-center">
                        <button className="text-sky-600 font-semibold p-2 hover:bg-sky-50 rounded-md">Add Another Sheet</button>
                    </div>
                </div>
                 <div className="text-right mt-6">
                    <button onClick={handleUpdateProcess} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Save All Changes</button>
                </div>
            </div>
        </PageLayout>
    );
};

export default EditDefaultAuditProcessPage
// src/pages/CreateAuditProcessPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit, Save, LogOut, Bell, Users, Building, Briefcase, ClipboardCheck, ArrowLeft, ArrowRight } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';

const API_BASE_URL = 'http://localhost:5005';


/// Helper component for a single editable row in the list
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
const CreateAuditProcessPage = ({ user, onLogout, userRole, navigate }) => {
    const [processName, setProcessName] = useState('');
    const [sheets, setSheets] = useState([]);
    const [subcontractorYearId, setSubcontractorYearId] = useState(null);
    const [subcontractorYearDetails, setSubcontractorYearDetails] = useState(null);
    
    const [sheetName, setSheetName] = useState('');
    const [repeatMonths, setRepeatMonths] = useState(false);
    const [rows, setRows] = useState([]);
    const [customColumns, setCustomColumns] = useState([]);
    const [newRowName, setNewRowName] = useState('');
    const [newColumnName, setNewColumnName] = useState('');
    const [includeDescription, setIncludeDescription] = useState(true);
    const [includeMonths, setIncludeMonths] = useState(false);

    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('subcontractorYearId');
        setSubcontractorYearId(id);
        if (id) {
            const fetchDetails = async () => {
                try {
                    const response = await fetch(`${API_BASE_URL}/api/subcontractors/year/${id}`, { headers: { 'Authorization': `Bearer ${authToken}` }});
                    if (response.ok) setSubcontractorYearDetails(await response.json());
                } catch (err) { console.error(err); }
            };
            fetchDetails();
        }
    }, [authToken]);

    useEffect(() => {
        if (repeatMonths) {
            setSheetName('Repeat_for_each_month');
            setIncludeDescription(false);
        } else {
            setSheetName('');
            setIncludeDescription(true);
        }
    }, [repeatMonths]);
    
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
    
    const handleAddColumn = () => { if (!newColumnName.trim()) return; setCustomColumns([...customColumns, { id: Date.now(), name: newColumnName.trim(), columnType: 'Custom' }]); setNewColumnName(''); };
    const handleDeleteColumn = (id) => { setCustomColumns(customColumns.filter(c => c.id !== id)); };
    const moveColumn = (id, direction) => {
        const allCols = assembledColumns;
        const index = allCols.findIndex(col => col.id === id);
        if ((direction === -1 && index <= 0) || (direction === 1 && index >= allCols.length - 1)) return;
        if (direction === -1 && index === 1 && allCols[0].columnType === 'Description') return;
        const customIndex = customColumns.findIndex(c => c.id === id);
        if (customIndex === -1) return;
        const newCustomCols = [...customColumns];
        const item = newCustomCols.splice(customIndex, 1)[0];
        newCustomCols.splice(customIndex + direction, 0, item);
        setCustomColumns(newCustomCols);
    };
    
    const generateMonthHeaders = (start, end) => {
        let startDate = new Date(start);
        let endDate = new Date(end);
        let months = [];
        let currentDate = new Date(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1);
        while (currentDate <= endDate) {
            months.push(currentDate.toLocaleString('en-ZA', { month: 'short', year: 'numeric', timeZone: 'Africa/Johannesburg' }));
            currentDate.setMonth(currentDate.getMonth() + 1);
        }
        return months;
    };

    const assembledColumns = useMemo(() => {
        let newColumns = [];
        if (includeDescription) newColumns.push({ id: 'col-desc', name: 'Description', columnType: 'Description' });
        newColumns.push(...customColumns);
        if (includeMonths && subcontractorYearDetails) {
            const monthHeaders = generateMonthHeaders(subcontractorYearDetails.startDate, subcontractorYearDetails.endDate);
            monthHeaders.forEach(month => newColumns.push({ id: `month-${month}`, name: month, columnType: 'Month' }));
        }
        return newColumns;
    }, [includeDescription, includeMonths, customColumns, subcontractorYearDetails]);

    const handleAddSheet = () => {
        if (!sheetName.trim()) { alert('Please provide a sheet name or select "Repeat for each month".'); return; }
        if (rows.length === 0) { alert('A sheet must have at least one row.'); return; }
        if (!repeatMonths && !assembledColumns.some(c => c.columnType === 'Description')) { alert("A Description column is required for non-repeating sheets."); return; }
        
        const newSheet = { id: Date.now(), name: sheetName, repeatForEachMonth: repeatMonths, rows, columns: assembledColumns };
        setSheets([...sheets, newSheet]);
        setSheetName(''); setRepeatMonths(false); setRows([]); setCustomColumns([]); setIncludeDescription(true); setNewRowName(''); setNewColumnName(''); setIncludeMonths(false);
    };

    const handleSaveProcess = async () => {
        if (!processName.trim()) { alert("Please provide a process name."); return; }
        if (sheets.length === 0) { alert("Please add at least one sheet to the process."); return; }
        const processPayload = {
            name: processName,
            subcontractorYearId: parseInt(subcontractorYearId),
            sheets: sheets.map(s => {
                const { id, ...sheetData } = s;
                return {
                    ...sheetData,
                    rows: s.rows.map(r => { const { id, ...rowData } = r; return rowData; }),
                    columns: s.columns.map(c => { const { id, ...columnData } = c; return columnData; })
                };
            })
        };
        try {
            const response = await fetch(`${API_BASE_URL}/api/auditprocesses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(processPayload)
            });
            if (response.ok) {
                alert("Audit Process saved successfully!");
                navigate('/audit-processes');
            } else { throw new Error("Failed to save the audit process."); }
        } catch (error) { alert(error.message); }
    };

    return (
        <PageLayout title="Create Audit Process" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow">
                    <h3 className="font-bold mb-2">Process Name: {processName || "(Not Set)"}</h3>
                    <h4 className="font-semibold text-gray-700 mb-2">Added Sheets ({sheets.length})</h4>
                    <div className="space-y-2">
                        {sheets.map(s => (<div key={s.id} className="p-2 border rounded"><p className="font-medium">{s.name}</p><p className="text-xs text-gray-500">{s.rows.length} rows, {s.columns.length} columns</p></div>))}
                    </div>
                </div>
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                         <label className="block text-lg font-bold text-gray-800 mb-2">Process Name</label>
                         <input type="text" value={processName} onChange={e => setProcessName(e.target.value)} placeholder="e.g., Monthly Safety Check" className="w-full p-2 border rounded-md" />
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                        <h3 className="text-xl font-bold border-b pb-2">Sheet Builder</h3>
                        <div>
                            <label className="block font-medium mb-1">Sheet Name</label>
                            <input type="text" value={sheetName} onChange={e => setSheetName(e.target.value)} disabled={repeatMonths} placeholder="e.g., Vehicle Inspection" className="w-full p-2 border rounded-md disabled:bg-gray-100"/>
                            <div className="flex items-center mt-2"><input type="checkbox" id="repeat" checked={repeatMonths} onChange={e => setRepeatMonths(e.target.checked)} className="h-4 w-4 rounded"/><label htmlFor="repeat" className="ml-2 text-sm">Repeat for each month of the year</label></div>
                        </div>
                        <div>
                             <label className="block font-medium mb-1">Rows</label>
                             <div className="flex gap-2"><input type="text" value={newRowName} onChange={e => setNewRowName(e.target.value)} placeholder="Enter row name..." className="flex-grow p-2 border rounded-md"/><button onClick={handleAddRow} className="px-4 py-2 bg-gray-200 rounded-md text-sm font-medium">Add Row</button></div>
                             <button onClick={handleAddEmptyRow} className="text-sm text-sky-600 mt-1">Add Empty Row</button>
                             <div className="mt-2 space-y-1 max-h-40 overflow-y-auto p-1 border rounded-md">{rows.map(row => <EditableRow key={row.id} item={row} onUpdate={handleUpdateRow} onDelete={handleDeleteRow} onMoveUp={(id) => moveRow(id, -1)} onMoveDown={(id) => moveRow(id, 1)} />)}</div>
                        </div>
                        <div>
                            <label className="block font-medium mb-1">Columns</label>
                             <div className="flex items-center"><input type="checkbox" id="desc" checked={includeDescription} onChange={e => setIncludeDescription(e.target.checked)} disabled={repeatMonths} className="h-4 w-4"/><label htmlFor="desc" className="ml-2 text-sm">Description</label></div>
                            <div className="flex items-center mt-1"><input type="checkbox" id="months" checked={includeMonths} onChange={e => setIncludeMonths(e.target.checked)} className="h-4 w-4"/><label htmlFor="months" className="ml-2 text-sm">Months of the year</label></div>
                            <div className="flex gap-2 mt-2"><input type="text" value={newColumnName} onChange={e => setNewColumnName(e.target.value)} placeholder="Add custom column..." className="flex-grow p-2 border rounded-md"/><button onClick={handleAddColumn} className="px-4 py-2 bg-gray-200 rounded-md text-sm font-medium">Add Column</button></div>
                            <div className="mt-2 border rounded-md p-2 space-x-2 flex flex-wrap gap-y-2">
                                {assembledColumns.map(col => (
                                    <div key={col.id} className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
                                        <span>{col.name}</span>
                                        {col.columnType === 'Custom' && <button onClick={() => handleDeleteColumn(col.id)} className="ml-2 text-red-500 hover:text-red-700">&times;</button>}
                                        <button onClick={() => moveColumn(col.id, -1)} className="ml-2"><ArrowLeft size={14}/></button>
                                        <button onClick={() => moveColumn(col.id, 1)} className=""><ArrowRight size={14}/></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="text-right pt-4"><button onClick={handleAddSheet} className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700">Add Sheet to Process</button></div>
                    </div>
                    <div className="text-right"><button onClick={handleSaveProcess} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 text-lg">Save Process</button></div>
                </div>
            </div>
        </PageLayout>
    );
};

export default CreateAuditProcessPage;

// src/pages/SubcontractorsPage.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Briefcase, PlusCircle, Edit, Trash2, FilterIcon, LogOut, Bell, Plus, Users, Building } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';


const API_BASE_URL = 'http://localhost:5005';

const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};
const Select = ({ label, value, onChange, options, disabled = false }) => (
    <div>
        <label className="block font-medium text-sm mb-1">{label}</label>
        <select value={value} onChange={e => onChange(e.target.value)} className="w-full p-2 border rounded-md bg-white disabled:bg-gray-100" disabled={disabled} required>
            <option value="">Select {label}</option>
            {options.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
        </select>
    </div>
);

// --- Page Specific Components ---
const SubcontractorFormModal = ({ isOpen, onClose, onSave, editingSub }) => {
    const [name, setName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    useEffect(() => { if (isOpen) { setName(editingSub ? editingSub.name : ''); } }, [isOpen, editingSub]);
    const handleSubmit = (e) => { e.preventDefault(); onSave({ id: editingSub?.id, name }, setIsSubmitting); };
    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h3 className="text-lg font-bold mb-4">{editingSub ? 'Edit' : 'Create'} Subcontractor</h3>
            <form onSubmit={handleSubmit}>
                <label className="block mb-2 font-medium">Subcontractor Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border rounded" required />
                <div className="mt-4 flex justify-end space-x-2"><button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button><button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Saving...' : 'Save'}</button></div>
            </form>
        </Modal>
    );
};
const SubcontractorYearFormModal = ({ isOpen, onClose, data, onSave }) => {
    const { subcontractors, companies } = data;
    const [subcontractorId, setSubcontractorId] = useState('');
    const [companyId, setCompanyId] = useState('');
    const [mineId, setMineId] = useState('');
    const [yearId, setYearId] = useState('');
    const [mines, setMines] = useState([]);
    const [years, setYears] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        if (!companyId) { setMines([]); setMineId(''); return; }
        const fetchMines = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/companies/company/${companyId}/mines`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.ok) setMines(await response.json());
                else setMines([]);
            } catch (error) { console.error(error); setMines([]); }
        };
        fetchMines();
    }, [companyId, authToken]);
    useEffect(() => {
        if (!mineId) { setYears([]); setYearId(''); return; }
        const fetchYears = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/companies/mine/${mineId}/years`, { headers: { 'Authorization': `Bearer ${authToken}` } });
                if (response.ok) setYears(await response.json());
                else setYears([]);
            } catch (error) { console.error(error); setYears([]); }
        };
        fetchYears();
    }, [mineId, authToken]);

    const handleCompanyChange = (id) => { setCompanyId(id); setMineId(''); setYearId(''); setMines([]); setYears([]); };
    const handleMineChange = (id) => { setMineId(id); setYearId(''); setYears([]); };
    const handleSubmit = (e) => { e.preventDefault(); if (!subcontractorId || !companyId || !mineId || !yearId) { alert("Please fill out all fields."); return; } onSave({ subcontractorId: parseInt(subcontractorId), companyId: parseInt(companyId), mineId: parseInt(mineId), yearId: parseInt(yearId) }, setIsSubmitting); };
    
    if(!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
             <h3 className="text-lg font-bold mb-4">Assign Subcontractor to Year</h3>
             <form onSubmit={handleSubmit} className="space-y-4">
                <Select label="Subcontractor" value={subcontractorId} onChange={setSubcontractorId} options={subcontractors} />
                <Select label="Company" value={companyId} onChange={handleCompanyChange} options={companies} />
                <Select label="Mine" value={mineId} onChange={handleMineChange} options={mines} disabled={!companyId || mines.length === 0} />
                <Select label="Year" value={yearId} onChange={setYearId} options={years} disabled={!mineId || years.length === 0} />
                <div className="mt-4 flex justify-end space-x-2"><button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button><button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Assigning...' : 'Assign'}</button></div>
             </form>
        </Modal>
    );
};

// --- Main Page Component ---
const SubcontractorsPage = ({ user, onLogout, userRole, navigate }) => {
    const [subcontractors, setSubcontractors] = useState([]);
    const [subcontractorYears, setSubcontractorYears] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [isYearModalOpen, setIsYearModalOpen] = useState(false);
    const [editingSub, setEditingSub] = useState(null);
    const [filter, setFilter] = useState('');
    const authToken = localStorage.getItem('authToken');

    const fetchData = useCallback(async (endpoint, setter) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.status === 401) { onLogout(); return; }
            if (!response.ok) throw new Error(`Failed to fetch from ${endpoint}`);
            setter(await response.json());
        } catch (error) { console.error(error); }
    }, [authToken, onLogout]);

    useEffect(() => {
        fetchData('/api/subcontractors', setSubcontractors);
        fetchData('/api/subcontractors/year', setSubcontractorYears);
        fetchData('/api/companies/companies', setCompanies);
    }, [fetchData]);

    const filteredAndSortedSubcontractors = useMemo(() => {
        return subcontractors
            .filter(sub => sub.name.toLowerCase().includes(filter.toLowerCase()))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [subcontractors, filter]);

    const filteredSubcontractorYears = useMemo(() => {
        return subcontractorYears.filter(sy => 
            sy.subcontractorName.toLowerCase().includes(filter.toLowerCase())
        );
    }, [subcontractorYears, filter]);

    const handleOpenSubModal = (sub = null) => { setEditingSub(sub); setIsSubModalOpen(true); };
    const handleCloseSubModal = () => { setIsSubModalOpen(false); setEditingSub(null); };

    const handleApiCall = async (url, options) => {
        try {
            const response = await fetch(url, options);
            if (response.status === 401) { onLogout(); throw new Error("Unauthorized"); }
            if (!response.ok) {
                let errorText = await response.text();
                try {
                    const errorJson = JSON.parse(errorText);
                    if (errorJson.errors) errorText = Object.values(errorJson.errors).flat().join('\n');
                    else if (errorJson.title) errorText = errorJson.title;
                } catch (e) { /* Not JSON */ }
                throw new Error(`Request failed (Status: ${response.status}). Server says:\n${errorText}`);
            }
            return response;
        } catch (error) {
            if (error.message !== "Unauthorized") alert(error.message);
            return null;
        }
    };

    const handleSaveSubcontractor = async (sub, setIsSubmitting) => {
        setIsSubmitting(true);
        const url = sub.id ? `${API_BASE_URL}/api/subcontractors/${sub.id}` : `${API_BASE_URL}/api/subcontractors`;
        const method = sub.id ? 'PUT' : 'POST';
        const options = { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }, body: JSON.stringify({ name: sub.name }) };
        const response = await handleApiCall(url, options);
        if (response) { fetchData('/api/subcontractors', setSubcontractors); handleCloseSubModal(); }
        setIsSubmitting(false);
    };

    const handleDeleteSubcontractor = async (id) => {
        if (window.confirm('Are you sure? This will also remove all its year assignments.')) {
            const response = await handleApiCall(`${API_BASE_URL}/api/subcontractors/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` } });
            if(response) { fetchData('/api/subcontractors', setSubcontractors); fetchData('/api/subcontractors/year', setSubcontractorYears); }
        }
    };

    const handleSaveSubcontractorYear = async (assignment, setIsSubmitting) => {
        setIsSubmitting(true);
        const options = { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }, body: JSON.stringify(assignment) };
        const response = await handleApiCall(`${API_BASE_URL}/api/subcontractors/year`, options);
        if (response) { fetchData('/api/subcontractors/year', setSubcontractorYears); setIsYearModalOpen(false); }
        setIsSubmitting(false);
    };
    
    const handleDeleteSubcontractorYear = async (id) => {
        if (window.confirm('Are you sure?')) {
            const response = await handleApiCall(`${API_BASE_URL}/api/subcontractors/year/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response) fetchData('/api/subcontractors/year', setSubcontractorYears);
        }
    };

    return (
        <PageLayout title="Subcontractor Management" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="text-xl font-bold">Subcontractors</h2>
                            <button onClick={() => handleOpenSubModal()} className="flex items-center bg-sky-600 text-white px-3 py-1.5 rounded-lg text-sm"><PlusCircle size={16} className="mr-2" />Add</button>
                        </div>
                        <div className="relative mb-4">
                            <input type="text" placeholder="Filter subcontractors..." value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full p-2 pl-8 border rounded-md" />
                            <FilterIcon size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow">
                            <ul>{filteredAndSortedSubcontractors.map(sub => (<li key={sub.id} className="flex justify-between items-center py-2 border-b"><span className="font-medium">{sub.name}</span><div className="space-x-2"><button onClick={() => handleOpenSubModal(sub)} className="text-blue-600"><Edit size={16} /></button><button onClick={() => handleDeleteSubcontractor(sub.id)} className="text-red-600"><Trash2 size={16} /></button></div></li>))}</ul>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="text-xl font-bold">Year Assignments</h2>
                             <button onClick={() => setIsYearModalOpen(true)} className="flex items-center bg-sky-600 text-white px-3 py-1.5 rounded-lg text-sm"><PlusCircle size={16} className="mr-2" />Assign</button>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow">
                             <table className="min-w-full text-sm">
                                <thead><tr><th className="text-left font-semibold p-2">Subcontractor</th><th className="text-left font-semibold p-2">Details</th><th className="text-left font-semibold p-2"></th></tr></thead>
                                <tbody>{filteredSubcontractorYears.map(sy => (<tr key={sy.id} className="border-t"><td className="p-2 font-medium">{sy.subcontractorName}</td><td className="p-2 text-gray-600">{sy.companyName} / {sy.mineName} / {sy.yearName}</td><td className="p-2 text-right"><button onClick={() => handleDeleteSubcontractorYear(sy.id)} className="text-red-600"><Trash2 size={16} /></button></td></tr>))}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            <SubcontractorFormModal isOpen={isSubModalOpen} onClose={handleCloseSubModal} onSave={handleSaveSubcontractor} editingSub={editingSub} />
            <SubcontractorYearFormModal isOpen={isYearModalOpen} onClose={() => setIsYearModalOpen(false)} data={{ subcontractors, companies }} onSave={handleSaveSubcontractorYear} />
        </PageLayout>
    );
};

export default SubcontractorsPage;

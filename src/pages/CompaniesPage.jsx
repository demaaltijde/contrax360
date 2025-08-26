import React, { useState, useEffect, useCallback } from 'react';
import { Building, Gem, Calendar, PlusCircle, LogOut, Bell, Plus, Users } from 'lucide-react';


import PageLayout from '../components/layout/PageLayout';
const API_BASE_URL = 'http://localhost:5005';

const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};

// --- Modal Components ---

const CreateCompanyModal = ({ isOpen, onClose, onCompanyCreated }) => {
    const [name, setName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/companies/company`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({ name })
            });
            if (response.ok) {
                onCompanyCreated();
                onClose();
            } else {
                const errorData = await response.text();
                alert(`Failed to create company: ${errorData}`);
            }
        } catch (error) {
            alert('An error occurred while creating the company.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Create New Company</h2>
            <form onSubmit={handleSubmit}>
                <label className="block mb-2 font-medium">Company Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border rounded" required />
                <div className="mt-6 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Creating...' : 'Create'}</button>
                </div>
            </form>
        </Modal>
    );
};

const CreateMineModal = ({ isOpen, onClose, companies, onMineCreated, selectedCompanyId }) => {
    const [companyId, setCompanyId] = useState('');
    const [name, setName] = useState('');
    const [country, setCountry] = useState('');
    const [location, setLocation] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        if (isOpen) {
            setCompanyId(selectedCompanyId || (companies.length > 0 ? companies[0].id : ''));
        }
    }, [isOpen, selectedCompanyId, companies]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!companyId) { alert("Please select a company."); return; }
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/companies/mine`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({ name, country, location, companyId: parseInt(companyId) })
            });
            if (response.ok) {
                onMineCreated(companyId);
                onClose();
            } else { 
                const errorText = await response.text();
                alert(`Failed to create mine: ${errorText}`);
            }
        } catch (error) { alert('An error occurred.'); }
        finally { setIsSubmitting(false); }
    };

    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Create New Mine</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block font-medium">Link to Company</label>
                    <select value={companyId} onChange={e => setCompanyId(e.target.value)} className="w-full p-2 border rounded-md bg-white" required>
                         {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div><label className="block font-medium">Mine Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded" required /></div>
                <div><label className="block font-medium">Country</label><input type="text" value={country} onChange={e => setCountry(e.target.value)} className="w-full p-2 border rounded" /></div>
                <div><label className="block font-medium">Location</label><input type="text" value={location} onChange={e => setLocation(e.target.value)} className="w-full p-2 border rounded" /></div>
                 <div className="mt-6 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Creating...' : 'Create Mine'}</button>
                </div>
            </form>
        </Modal>
    );
};

const CreateYearModal = ({ isOpen, onClose, selectedMine, onYearCreated }) => {
    const [name, setName] = useState(new Date().getFullYear().toString());
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedMine) { alert("A mine must be selected to create a year."); return; }
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/companies/year`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify({ name, startDate, endDate, mineId: parseInt(selectedMine) })
            });
            if (response.ok) {
                onYearCreated(selectedMine);
                onClose();
            } else { 
                const errorText = await response.text();
                alert(`Failed to create year: ${errorText}`);
            }
        } catch (error) { alert('An error occurred.'); }
        finally { setIsSubmitting(false); }
    };

    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl font-bold mb-4">Create New Year</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div><label className="block font-medium">Year Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded" required /></div>
                <div><label className="block font-medium">Start Date</label><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border rounded" required /></div>
                <div><label className="block font-medium">End Date</label><input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border rounded" required /></div>
                <div className="mt-6 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Creating...' : 'Create Year'}</button>
                </div>
            </form>
        </Modal>
    );
};


// --- Main Companies Page Component ---
const CompaniesPage = ({ user, onLogout, userRole, navigate }) => {
    const [companies, setCompanies] = useState([]);
    const [mines, setMines] = useState([]);
    const [years, setYears] = useState([]);
    const [selectedCompany, setSelectedCompany] = useState('');
    const [selectedMine, setSelectedMine] = useState('');
    const [isCompanyModalOpen, setCompanyModalOpen] = useState(false);
    const [isMineModalOpen, setMineModalOpen] = useState(false);
    const [isYearModalOpen, setYearModalOpen] = useState(false);
    const authToken = localStorage.getItem('authToken');

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const options = { month: 'short', year: 'numeric', timeZone: 'UTC' };
        return date.toLocaleDateString('en-ZA', options).replace(',', '');
    };
    
    const fetchData = useCallback(async (endpoint, setter) => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (response.ok) setter(await response.json());
            else if (response.status === 401) onLogout();
        } catch (error) { console.error("Fetch Error:", error); }
    }, [authToken, onLogout]);

    useEffect(() => { fetchData('/api/companies/companies', setCompanies); }, [fetchData]);
    useEffect(() => {
        if (selectedCompany) {
            fetchData(`/api/companies/company/${selectedCompany}/mines`, setMines);
            setYears([]); setSelectedMine('');
        } else {
             setMines([]); setYears([]); setSelectedMine('');
        }
    }, [selectedCompany, fetchData]);
    useEffect(() => {
        if (selectedMine) {
            fetchData(`/api/companies/mine/${selectedMine}/years`, setYears);
        } else {
            setYears([]);
        }
    }, [selectedMine, fetchData]);
    
    const handleApiSubmit = async (endpoint, payload, method = 'POST') => {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error("API request failed.");
            return true;
        } catch (error) {
            alert(error.message);
            return false;
        }
    };

    const handleCreateCompany = async (payload) => { if (await handleApiSubmit('/api/companies/company', payload)) fetchData('/api/companies/companies', setCompanies); };
    const handleCreateMine = async (payload) => { if (await handleApiSubmit('/api/companies/mine', payload)) fetchData(`/api/companies/company/${payload.companyId}/mines`, setMines); };
    const handleCreateYear = async (payload) => { if (await handleApiSubmit('/api/companies/year', payload)) fetchData(`/api/companies/mine/${payload.mineId}/years`, setYears); };

    return (
        <PageLayout title="Company & Mine Management" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <button onClick={() => setCompanyModalOpen(true)} className="flex items-center justify-center p-4 bg-white rounded-lg shadow hover:bg-gray-50"><PlusCircle className="mr-2 text-sky-600"/>Create New Company</button>
                    <button onClick={() => setMineModalOpen(true)} className="flex items-center justify-center p-4 bg-white rounded-lg shadow hover:bg-gray-50" disabled={companies.length === 0}><PlusCircle className="mr-2 text-sky-600"/>Create New Mine</button>
                    <button onClick={() => setYearModalOpen(true)} className="flex items-center justify-center p-4 bg-white rounded-lg shadow hover:bg-gray-50" disabled={!selectedMine}><PlusCircle className="mr-2 text-sky-600"/>Create New Year</button>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                            <select value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)} className="w-full p-2 border rounded-md bg-white">
                                <option value="">Select a Company</option>
                                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Mine</label>
                            <select value={selectedMine} onChange={(e) => setSelectedMine(e.target.value)} className="w-full p-2 border rounded-md bg-white" disabled={!selectedCompany}>
                                <option value="">Select a Mine</option>
                                {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <h3 className="text-lg font-semibold mt-6 mb-2">Years for Selected Mine</h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start Date</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">End Date</th></tr></thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {years.map(y => (
                                    <tr key={y.id}>
                                        <td className="px-6 py-4">{y.name}</td>
                                        <td className="px-6 py-4">{formatDate(y.startDate)}</td>
                                        <td className="px-6 py-4">{formatDate(y.endDate)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {selectedMine && years.length === 0 && <p className="text-center p-4">No years found for this mine.</p>}
                    </div>
                </div>
            </div>

            <CreateCompanyModal isOpen={isCompanyModalOpen} onClose={() => setCompanyModalOpen(false)} onCompanyCreated={handleCreateCompany} />
            <CreateMineModal isOpen={isMineModalOpen} onClose={() => setMineModalOpen(false)} companies={companies} onMineCreated={handleCreateMine} selectedCompanyId={selectedCompany} />
            <CreateYearModal isOpen={isYearModalOpen} onClose={() => setYearModalOpen(false)} selectedMine={selectedMine} onYearCreated={handleCreateYear} />
        </PageLayout>
    );
};

export default CompaniesPage;

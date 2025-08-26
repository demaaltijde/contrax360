// src/components/pages/AdminPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import PageLayout from '../components/layout/PageLayout.jsx';
import { Users, Trash2, UserPlus, ShieldCheck, Send, Bell, Plus, LogOut, Building, Briefcase, ClipboardCheck, FileCheck, Link as LinkIcon, Mail, Check, X ,  Edit } from 'lucide-react';


const API_BASE_URL = 'http://localhost:5005';

const Modal = ({ children, isOpen, onClose }) => {
    if (!isOpen) return null;
    return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50" onClick={onClose}><div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative" onClick={e => e.stopPropagation()}><button onClick={onClose} className="absolute -top-3 -right-3 text-white bg-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-800">&times;</button>{children}</div></div>;
};

const InviteUserForm = ({ onUserInvited, companies, subcontractors }) => {
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [role, setRole] = useState('Reader');
    const [selectedEntity, setSelectedEntity] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const authToken = localStorage.getItem('authToken');

    useEffect(() => {
        if (selectedEntity.startsWith('company-')) setRole('Reader');
        else if (selectedEntity.startsWith('sub-')) setRole('Contributor');
    }, [selectedEntity]);

    const handleRoleChange = (newRole) => {
        setRole(newRole);
        if (newRole === 'Admin') setSelectedEntity('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        let companyName = '';
        if (role === 'Admin') companyName = 'Admin';
        else if (selectedEntity) {
            const [type, id] = selectedEntity.split('-');
            if (type === 'company') companyName = companies.find(c => c.id === parseInt(id))?.name || '';
            else if (type === 'sub') companyName = subcontractors.find(s => s.id === parseInt(id))?.name || '';
        }
        const payload = { email, firstName, lastName, company: companyName, role };
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/invite-user`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                alert('Invitation sent successfully!');
                onUserInvited();
                setEmail(''); setFirstName(''); setLastName(''); setRole('Reader'); setSelectedEntity('');
            } else {
                const errorData = await response.json();
                alert(`Error: ${errorData.message}`);
            }
        } catch (error) { alert('An unexpected error occurred.'); } 
        finally { setIsSubmitting(false); }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center"><UserPlus className="mr-2" /> Invite New User</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="p-2 border rounded-md" />
                <input type="text" placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} required className="p-2 border rounded-md" />
                <input type="text" placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} required className="p-2 border rounded-md" />
                <select value={role} onChange={e => handleRoleChange(e.target.value)} className="p-2 border rounded-md bg-white">
                    <option value="Reader">Reader</option><option value="Contributor">Contributor</option><option value="Admin">Admin</option>
                </select>
                <select value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)} className="p-2 border rounded-md bg-white disabled:bg-gray-100" disabled={role === 'Admin'}>
                    <option value="">Select Company/Sub...</option>
                    <optgroup label="Companies">{companies.map(c => <option key={`company-${c.id}`} value={`company-${c.id}`}>{c.name}</option>)}</optgroup>
                    <optgroup label="Subcontractors">{subcontractors.map(s => <option key={`sub-${s.id}`} value={`sub-${s.id}`}>{s.name}</option>)}</optgroup>
                </select>
                <button type="submit" disabled={isSubmitting} className="bg-sky-600 text-white p-2 rounded-md flex items-center justify-center hover:bg-sky-700 disabled:bg-sky-300"><Send className="mr-2" size={16} /> {isSubmitting ? 'Sending...' : 'Send Invite'}</button>
            </form>
        </div>
    );
};
const AssignSubcontractorYearModal = ({ isOpen, onClose, user, allSubcontractorYears, onSave }) => {
    const [selectedIds, setSelectedIds] = useState([]);
    useEffect(() => { if (user) setSelectedIds(user.assignedSubcontractorYears || []); }, [user]);
    const handleToggle = (id) => { setSelectedIds(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]); };
    const handleSave = () => { onSave(user.id, selectedIds); onClose(); };
    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h3 className="text-lg font-bold mb-4">Assign Years to {user.firstName} {user.lastName}</h3>
            <div className="max-h-80 overflow-y-auto p-2 border rounded-md space-y-1">
                {allSubcontractorYears.map(sy => (<label key={sy.id} className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-md cursor-pointer"><input type="checkbox" checked={selectedIds.includes(sy.id)} onChange={() => handleToggle(sy.id)} className="h-4 w-4 rounded"/><span>{`${sy.subcontractorName} / ${sy.companyName} / ${sy.mineName} / ${sy.yearName}`}</span></label>))}
            </div>
            <div className="mt-4 flex justify-end space-x-2"><button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button><button type="button" onClick={handleSave} className="px-4 py-2 rounded bg-sky-600 text-white">Save Assignments</button></div>
        </Modal>
    );
};
const EditUserModal = ({ isOpen, onClose, user, onSave }) => {
    const [formData, setFormData] = useState({ username: '', firstName: '', lastName: '', company: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || '',
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                company: user.company || ''
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...user, ...formData }, setIsSubmitting);
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h3 className="text-lg font-bold mb-4">Edit User: {user.firstName} {user.lastName}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="block font-medium">Username</label><input type="text" name="username" value={formData.username} onChange={handleChange} className="w-full p-2 border rounded-md" required /></div>
                <div><label className="block font-medium">First Name</label><input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full p-2 border rounded-md" required /></div>
                <div><label className="block font-medium">Last Name</label><input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full p-2 border rounded-md" required /></div>
                <div><label className="block font-medium">Company / Subcontractor</label><input type="text" name="company" value={formData.company} onChange={handleChange} className="w-full p-2 border rounded-md" /></div>
                <div className="mt-6 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded bg-sky-600 text-white disabled:bg-sky-300">{isSubmitting ? 'Saving...' : 'Save Changes'}</button>
                </div>
            </form>
        </Modal>
    );
};

// --- Main Page Component ---
const AdminPage = ({ user, onLogout, navigate, userRole }) => {
    const [users, setUsers] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [subcontractors, setSubcontractors] = useState([]);
    const [subcontractorYears, setSubcontractorYears] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const authToken = localStorage.getItem('authToken');

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [usersRes, companiesRes, subsRes, subYearsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/admin/users`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(`${API_BASE_URL}/api/companies/companies`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(`${API_BASE_URL}/api/subcontractors`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
                fetch(`${API_BASE_URL}/api/subcontractors/year`, { headers: { 'Authorization': `Bearer ${authToken}` } })
            ]);
            
            if (!usersRes.ok || !companiesRes.ok || !subsRes.ok || !subYearsRes.ok) throw new Error('Failed to fetch data.');

            setUsers(await usersRes.json());
            setCompanies(await companiesRes.json());
            setSubcontractors(await subsRes.json());
            setSubcontractorYears(await subYearsRes.json());
        } catch (err) { alert(err.message); } 
        finally { setIsLoading(false); }
    }, [authToken]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleOpenAssignModal = (userToAssign) => { setSelectedUser(userToAssign); setIsAssignModalOpen(true); };
    const handleOpenEditModal = (userToEdit) => { setSelectedUser(userToEdit); setIsEditModalOpen(true); };
    
    const handleSaveUser = async (updatedUserData, setIsSubmitting) => {
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/users/${updatedUserData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
                body: JSON.stringify(updatedUserData)
            });
            if (!response.ok) throw new Error("Failed to update user.");
            fetchData();
            setIsEditModalOpen(false);
        } catch (error) {
            alert(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSaveAssignments = async (userId, subYearIds) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/userassignments`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }, body: JSON.stringify({ userId, subcontractorYearIds: subYearIds }) });
            if (!response.ok) throw new Error("Failed to update assignments.");
            fetchData();
        } catch (error) { alert(error.message); }
    };
    const handleRoleChange = async (userId, newRole) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/assign-role`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }, body: JSON.stringify({ userId, role: newRole }) });
            if (response.ok) { alert('Role updated successfully!'); fetchData(); } 
            else { const errorData = await response.json(); throw new Error(errorData.message || 'Failed to update role.'); }
        } catch (err) { alert(err.message); }
    };
    const handleDeleteUser = async (userId) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` } });
             if(response.ok) { alert('User deleted successfully!'); fetchData(); } 
             else { const errorData = await response.json(); throw new Error(errorData.message || 'Failed to delete user.'); }
        } catch (err) { alert(err.message); }
    };
    const handleResendInvite = async (userId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/resend-invitation`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }, body: JSON.stringify({ userId }) });
            if (response.ok) alert('Invitation resent successfully!');
            else throw new Error("Failed to resend invitation.");
        } catch (err) { alert(err.message); }
    };

    return (
        <PageLayout title="User Management" user={user} onLogout={onLogout} userRole={userRole} navigate={navigate}>
            <div className="p-6">
                <div className="flex items-center space-x-3 mb-6"><ShieldCheck size={32} className="text-sky-600"/><div><h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1><p className="text-sm text-gray-500">Manage users and their roles.</p></div></div>
                <InviteUserForm onUserInvited={fetchData} companies={companies} subcontractors={subcontractors} />
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">User List</h2>
                    {isLoading ? <p>Loading users...</p> : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company/Sub</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignments</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {users.map(u => (
                                        <tr key={u.id}>
                                            <td className="px-6 py-4 whitespace-nowrap"><div className="font-medium">{u.firstName} {u.lastName}</div><div className="text-sm text-gray-500">{u.email}</div></td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.company}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.role}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{(u.assignedSubcontractorYears || []).length} assigned</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">{u.emailConfirmed ? <span className="flex items-center text-green-600"><Check size={16} className="mr-1"/> Confirmed</span> : <span className="flex items-center text-red-600"><X size={16} className="mr-1"/> Not Confirmed</span>}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex items-center">
                                                <select onChange={(e) => handleRoleChange(u.id, e.target.value)} value={u.role || ''} className="p-1 border rounded text-xs bg-white">
                                                    <option>Admin</option><option>Contributor</option><option>Reader</option>
                                                </select>
                                                <button onClick={() => handleOpenAssignModal(u)} className="p-1 text-sky-600" title="Assign Years"><LinkIcon size={16} /></button>
                                                <button onClick={() => handleOpenEditModal(u)} className="p-1 text-blue-600" title="Edit User"><Edit size={16} /></button>
                                                {!u.emailConfirmed && <button onClick={() => handleResendInvite(u.id)} className="p-1 text-blue-600" title="Resend Invite"><Mail size={16} /></button>}
                                                <button onClick={() => handleDeleteUser(u.id)} className="p-1 text-red-600"><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            <AssignSubcontractorYearModal 
                isOpen={isAssignModalOpen} 
                onClose={() => setIsAssignModalOpen(false)}
                user={selectedUser}
                allSubcontractorYears={subcontractorYears}
                onSave={handleSaveAssignments}
            />
            <EditUserModal 
                isOpen={isEditModalOpen} 
                onClose={() => setIsEditModalOpen(false)}
                user={selectedUser}
                onSave={handleSaveUser}
            />
        </PageLayout>
    );
};

export default AdminPage;

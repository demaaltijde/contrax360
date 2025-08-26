// // src/components/layout/LeftSidebar.jsx
// import React from 'react';
// import { mockData } from '../../data/mockDashboardData';

// const LeftSidebar = ({ activeMenu, setActiveMenu }) => (
//   <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen fixed left-0 top-0">
//     <div className="p-6">
//       <h1 className="text-3xl font-bold text-white">Contrax360</h1>
//     </div>
//     <nav className="flex-grow px-4 space-y-2 overflow-y-auto">
//       <p className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Menu</p>
//       {mockData.sidebarMenu.map(item => (
//         <a
//           key={item.id}
//           href="#"
//           onClick={(e) => {
//             e.preventDefault();
//             setActiveMenu(item.id);
//           }}
//           className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors
//             ${activeMenu === item.id ? 'bg-sky-600 text-white' : 'hover:bg-gray-700 hover:text-white'}`}
//         >
//           {item.icon}
//           <span>{item.name}</span>
//           {item.count && (
//             <span className="ml-auto bg-sky-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
//               {item.count}
//             </span>
//           )}
//         </a>
//       ))}
//       <p className="px-2 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">General</p>
//       {mockData.sidebarGeneral.map(item => (
//         <a
//           key={item.id}
//           href="#"
//           onClick={(e) => {
//             e.preventDefault();
//             setActiveMenu(item.id);
//           }}
//           className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors
//             ${activeMenu === item.id ? 'bg-sky-600 text-white' : 'hover:bg-gray-700 hover:text-white'}`}
//         >
//           {item.icon}
//           <span>{item.name}</span>
//         </a>
//       ))}
//     </nav>
//     <div className="p-4 border-t border-gray-700 mt-auto">
//       <div className="flex items-center space-x-3">
//         <img 
//           src={mockData.user.avatarUrl} 
//           alt={mockData.user.name} 
//           className="w-10 h-10 rounded-full" 
//           onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/40x40/cccccc/FFFFFF?text=User"; }}
//         />
//         <div>
//           <p className="text-sm font-semibold text-white">{mockData.user.name}</p>
//           <p className="text-xs text-gray-400">{mockData.user.email}</p>
//         </div>
//       </div>
//     </div>
//   </div>
// );

// export default LeftSidebar;

// src/components/layout/LeftSidebar.jsx


// The component now accepts 'user' and 'onLogout' as props
// const LeftSidebar = ({ user, onLogout }) => {
//     // Function to get the user's initials for the avatar
//     const getInitials = (firstName, lastName) => {
//         const firstInitial = firstName ? firstName[0] : '';
//         const lastInitial = lastName ? lastName[0] : '';
//         return `${firstInitial}${lastInitial}`.toUpperCase() || 'U'; // Fallback to 'U' for User
//     };

//     return (
//         <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen fixed left-0 top-0">
//             <div className="p-6">
//                 <h1 className="text-3xl font-bold text-white">Contrax360</h1>
//             </div>
//             <nav className="flex-grow px-4 space-y-2 overflow-y-auto">
//                 <p className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">MENU</p>
//                 <a href="#" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-gray-700">
//                     <span>Dashboard</span>
//                 </a>
//                  <a href="#" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-gray-700">
//                     <span>Admin</span>
//                 </a>
//             </nav>
//             <div className="p-4 border-t border-gray-700 mt-auto">
//                  <div className="flex items-center space-x-3">
//                     {/* The avatar now uses the user's initials */}
//                     <img 
//                         src={`https://placehold.co/40x40/A78BFA/FFFFFF?text=${getInitials(user?.firstName, user?.lastName)}`} 
//                         alt="User Avatar" 
//                         className="w-10 h-10 rounded-full" 
//                     />
//                     <div className="flex-grow">
//                         {/* The user's full name is now displayed */}
//                         <p className="text-sm font-semibold text-white">{user?.firstName || 'User'} {user?.lastName || ''}</p>
//                         {/* The user's email is now displayed */}
//                         <p className="text-xs text-gray-400">{user?.email}</p>
//                     </div>
//                     {/* A logout button that calls the onLogout function passed in props */}
//                     <button 
//                         onClick={onLogout} 
//                         className="text-gray-400 hover:text-white transition-colors"
//                         title="Logout"
//                     >
//                         <LogOut size={20} />
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default LeftSidebar;

// src/components/layout/LeftSidebar.jsx

/////////////////////////////////////////////////////////////////////////////////////////////

// import React from 'react';
// import { LogOut, Users, Building, Briefcase, ClipboardCheck, FileCheck, HardDrive, Layers, File, ArrowLeft } from 'lucide-react';

// const LeftSidebar = ({ user, onLogout, userRoles = [], navigate }) => {
//     const getInitials = (firstName, lastName) => {
//         const first = firstName?.[0] || '';
//         const last = lastName?.[0] || '';
//         return `${first}${last}`.toUpperCase() || 'U';
//     };
    
//     const path = window.location.pathname;
//     const pathSegments = path.split('/').filter(Boolean); // e.g., ['audits', 'manage', '123', 'data']
//     const auditId = path.startsWith('/audits/manage/') ? pathSegments[2] : null;

//     const adminNav = [
//         { href: "/", name: "Users", icon: <Users size={20} /> },
//         { href: "/companies", name: "Companies", icon: <Building size={20} /> },
//         { href: "/subcontractors", name: "Subcontractors", icon: <Briefcase size={20} /> },
//         { href: "/audit-processes", name: "Audit Processes", icon: <ClipboardCheck size={20} /> },
//         { href: "/audits", name: "Audits", icon: <FileCheck size={20} /> },
//     ];

//     const contributorDashboardNav = [
//         { href: "/", name: "My Audits", icon: <HardDrive size={20} /> },
//     ];

//     const contributorAuditDetailNav = [
//         { href: `/audits/manage/${auditId}/data`, name: "Data", icon: <HardDrive size={20} /> },
//         { href: `/audits/manage/${auditId}/files`, name: "Files", icon: <File size={20} /> },
//         { href: `/audits/manage/${auditId}/samples`, name: "Samples", icon: <Layers size={20} /> },
//     ];
    
//     let navLinks = [];
//     if (userRoles.includes('Admin')) {
//         navLinks = adminNav;
//     } else if (userRoles.includes('Contributor')) {
//         // If we are inside a specific audit, show the detail nav, otherwise show the dashboard nav
//         navLinks = auditId ? contributorAuditDetailNav : contributorDashboardNav;
//     }

//     return (
//         <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen fixed left-0 top-0">
//             <div className="p-6"><h1 className="text-3xl font-bold text-white">Contrax360</h1></div>
//             <nav className="flex-grow px-4 space-y-1">
//                 {auditId && userRoles.includes('Contributor') && (
//                     <button onClick={() => navigate('/')} className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left text-gray-400 hover:bg-gray-700 hover:text-white mb-4">
//                         <ArrowLeft size={20}/><span>Back to Audits</span>
//                     </button>
//                 )}
//                 <p className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">MENU</p>
//                 {navLinks.map(link => (
//                      <a 
//                         key={link.name} 
//                         href={link.href} 
//                         className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
//                             path.startsWith(link.href) && (link.href !== "/" || path === "/") ? 'bg-sky-600 text-white' : 'hover:bg-gray-700'
//                         }`}
//                      >
//                         {link.icon}
//                         <span>{link.name}</span>
//                     </a>
//                 ))}
//             </nav>
//             <div className="p-4 border-t border-gray-700 mt-auto">
//                  <div className="flex items-center space-x-3">
//                     <img src={`https://placehold.co/40x40/A78BFA/FFFFFF?text=${getInitials(user?.firstName, user?.lastName)}`} alt="User Avatar" className="w-10 h-10 rounded-full" />
//                     <div className="flex-grow"><p className="text-sm font-semibold text-white">{user?.firstName || 'User'} {user?.lastName || ''}</p><p className="text-xs text-gray-400">{user?.email}</p></div>
//                     <button onClick={onLogout} className="text-gray-400 hover:text-white" title="Logout"><LogOut size={20} /></button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default LeftSidebar;




// const LeftSidebar = ({ user, onLogout, userRole, navigate }) => {
//     const getInitials = (firstName, lastName) => {
//         const first = firstName?.[0] || '';
//         const last = lastName?.[0] || '';
//         return `${first}${last}`.toUpperCase() || 'U';
//     };
//     const path = window.location.pathname;
//     const pathSegments = path.split('/').filter(Boolean);
//     const auditId = path.startsWith('/audits/manage/') ? pathSegments[2] : null;

//     const adminNav = [
//         { href: "/", name: "Users", icon: <Users size={20} /> },
//         { href: "/companies", name: "Companies", icon: <Building size={20} /> },
//         { href: "/subcontractors", name: "Subcontractors", icon: <Briefcase size={20} /> },
//         { href: "/audit-processes", name: "Audit Processes", icon: <ClipboardCheck size={20} /> },
//         { href: "/audits", name: "Audits", icon: <FileCheck size={20} /> },
//     ];

//     const contributorDashboardNav = [ { href: "/", name: "My Audits", icon: <HardDrive size={20} /> } ];
//     const contributorAuditDetailNav = [
//         { href: `/audits/manage/${auditId}/data`, name: "Data", icon: <HardDrive size={20} /> },
//         { href: `/audits/manage/${auditId}/files`, name: "Files", icon: <FileIcon size={20} /> },
//         { href: `/audits/manage/${auditId}/samples`, name: "Samples", icon: <Layers size={20} /> },
//     ];
//     console.log(userRole);
//     let navLinks = [];
//     if (userRole === 'Admin') { navLinks = adminNav; } 
//     else if (userRole === 'Contributor') { navLinks = auditId ? contributorAuditDetailNav : contributorDashboardNav; }

//     return (
//         <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen fixed left-0 top-0">
//             <div className="p-6"><h1 className="text-3xl font-bold text-white">Contrax360</h1></div>
//             <nav className="flex-grow px-4 space-y-1">
//                  {auditId && userRole === 'Contributor' && (
//                     <button onClick={() => navigate('/')} className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left text-gray-400 hover:bg-gray-700 hover:text-white mb-4">
//                         <ArrowLeft size={20}/><span>Back to Audits List</span>
//                     </button>
//                 )}
//                 <p className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">MENU</p>
//                 {navLinks.map(link => (
//                      <a key={link.name} href={link.href} onClick={(e) => { e.preventDefault(); navigate(link.href); }} className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${path.startsWith(link.href) && link.href !== "/" || path === link.href ? 'bg-sky-600 text-white' : 'hover:bg-gray-700'}`}>
//                         {link.icon}
//                         <span>{link.name}</span>
//                     </a>
//                 ))}
//             </nav>
//             <div className="p-4 border-t border-gray-700 mt-auto">
//                  <div className="flex items-center space-x-3">
//                     <img src={`https://placehold.co/40x40/A78BFA/FFFFFF?text=${getInitials(user?.firstName, user?.lastName)}`} alt="User Avatar" className="w-10 h-10 rounded-full" />
//                     <div className="flex-grow"><p className="text-sm font-semibold text-white">{user?.firstName || 'User'} {user?.lastName || ''}</p><p className="text-xs text-gray-400">{user?.email}</p></div>
//                     <button onClick={onLogout} className="text-gray-400 hover:text-white" title="Logout"><LogOut size={20} /></button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// src/components/layout/LeftSidebar.jsx
import React from 'react';
import { LogOut, Users, Building, Briefcase, ClipboardCheck, FileCheck, HardDrive, Layers, File as FileIcon, ArrowLeft, BookCopy } from 'lucide-react';

const LeftSidebar = ({ user, onLogout, userRole = '', navigate }) => {
    const getInitials = (firstName, lastName) => {
        const first = firstName?.[0] || '';
        const last = lastName?.[0] || '';
        return `${first}${last}`.toUpperCase() || 'U';
    };
    const path = window.location.pathname;
    const pathSegments = path.split('/').filter(Boolean);
    const auditId = path.startsWith('/audits/manage/') ? pathSegments[2] : null;

    const adminNav = [
        { href: "/", name: "Users", icon: <Users size={20} /> },
        { href: "/companies", name: "Companies", icon: <Building size={20} /> },
        { href: "/subcontractors", name: "Subcontractors", icon: <Briefcase size={20} /> },
        { href: "/audit-processes", name: "Audit Processes", icon: <ClipboardCheck size={20} /> },
        { href: "/default-audit-processes", name: "Default Processes", icon: <BookCopy size={20} /> },
        { href: "/files", name: "Files", icon: <FileIcon size={20} /> },
        { href: "/audits", name: "Audits", icon: <FileCheck size={20} /> },
        
    ];

    const contributorDashboardNav = [ { href: "/", name: "My Audits", icon: <HardDrive size={20} /> } ];
    const contributorAuditDetailNav = [
        { href: `/audits/manage/${auditId}/data`, name: "Data", icon: <HardDrive size={20} /> },
        // { href: `/audits/manage/${auditId}/files`, name: "Files", icon: <FileIcon size={20} /> },
        { href: `/audits/manage/${auditId}/samples`, name: "Samples", icon: <Layers size={20} /> },
    ];
    
    let navLinks = [];
    if (userRole === 'Admin') {
        navLinks = adminNav;
    } else if (userRole === 'Contributor') {
        navLinks = auditId ? contributorAuditDetailNav : contributorDashboardNav;
    }

    return (
        <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen fixed left-0 top-0">
            <div className="p-6"><h1 className="text-3xl font-bold text-white">Contrax360</h1></div>
            <nav className="flex-grow px-4 space-y-1">
                 {auditId && userRole === 'Contributor' && (
                    <button onClick={() => navigate('/')} className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left text-gray-400 hover:bg-gray-700 hover:text-white mb-4">
                        <ArrowLeft size={20}/><span>Back to Audits List</span>
                    </button>
                )}
                <p className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">MENU</p>
                {navLinks.map(link => (
                     <a 
                        key={link.name} 
                        href={link.href} 
                        onClick={(e) => {
                            e.preventDefault();
                            navigate(link.href);
                        }}
                        className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                            path.startsWith(link.href) && link.href !== "/" || path === link.href ? 'bg-sky-600 text-white' : 'hover:bg-gray-700'
                        }`}
                     >
                        {link.icon}
                        <span>{link.name}</span>
                    </a>
                ))}
            </nav>
            <div className="p-4 border-t border-gray-700 mt-auto">
                 <div className="flex items-center space-x-3">
                    <img src={`https://placehold.co/40x40/A78BFA/FFFFFF?text=${getInitials(user?.firstName, user?.lastName)}`} alt="User Avatar" className="w-10 h-10 rounded-full" />
                    <div className="flex-grow">
                        <p className="text-sm font-semibold text-white">{user?.firstName || 'User'} {user?.lastName || ''}</p>
                        <p className="text-xs text-gray-400">{user?.email}</p>
                    </div>
                    <button onClick={onLogout} className="text-gray-400 hover:text-white" title="Logout"><LogOut size={20} /></button>
                </div>
            </div>
        </div>
    );
};

export default LeftSidebar;

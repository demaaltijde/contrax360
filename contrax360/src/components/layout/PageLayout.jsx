// // src/components/layout/PageLayout.jsx
// import React, { useState } from 'react';
// import LeftSidebar from './LeftSidebar';
// import TopNavbar from './TopNavbar';

// const PageLayout = ({ children }) => {
//   const [activeMenu, setActiveMenu] = useState('overview'); // Manage active menu state here

//   return (
//     <div className="flex h-screen bg-gray-100 font-sans">
//       <LeftSidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
//       <div className="flex-1 flex flex-col overflow-hidden ml-64"> {/* ml-64 for fixed sidebar */}
//         <TopNavbar />
//         <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-6">
//           {children}
//         </main>
//       </div>
//     </div>
//   );
// };

// export default PageLayout;

// src/components/layout/PageLayout.jsx

///////////////////////////////////////////////////////////////////////
// import React from 'react';
// import { LogOut, Bell, Plus } from 'lucide-react'; // Import all necessary icons at the top level
// import LeftSidebar from './LeftSidebar.jsx';
// import TopNavbar from './TopNavbar.jsx';


// const PageLayout = ({ children, title, user, onLogout, userRole, navigate }) => (


//     <div className="flex h-screen bg-gray-100 font-sans">
//         <LeftSidebar user={user} onLogout={onLogout} userRole={userRole} navigate={navigate} />
//         <div className="flex-1 flex flex-col overflow-hidden ml-64"><TopNavbar title={title} /><main className="flex-1 overflow-x-hidden overflow-y-auto">{children}</main></div>
//     </div>
// );

// export default PageLayout;
////////////////////////////////////////////////////////////////////////

import React from 'react';
import { LogOut, Bell, Plus } from 'lucide-react'; // Import all necessary icons at the top level
import LeftSidebar from './LeftSidebar.jsx';
import TopNavbar from './TopNavbar.jsx';

const PageLayout = ({ children, title, user, onLogout, userRole, navigate }) => {


    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <LeftSidebar user={user} onLogout={onLogout} userRole={userRole} navigate={navigate} />
            <div className="flex-1 flex flex-col overflow-hidden ml-64">
                <TopNavbar title={title} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default PageLayout;
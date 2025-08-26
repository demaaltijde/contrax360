// src/components/layout/TopNavbar.jsx
import React from 'react';
import { ChevronDown, Search, Bell, Plus } from 'lucide-react';

// const TopNavbar = () => (
//   <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 border-b">
//     <div className="flex items-center">
//       <h2 className="text-xl font-semibold text-gray-800">Sales Admin</h2>
//       <ChevronDown size={20} className="ml-1 text-gray-500 cursor-pointer" />
//     </div>
//     <div className="flex items-center space-x-4 w-1/3">
//       <div className="relative w-full">
//         <input
//           type="text"
//           placeholder="Search anything in Contrax360..."
//           className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
//         />
//         <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//       </div>
//     </div>
//     <div className="flex items-center space-x-5">
//       <button className="relative text-gray-500 hover:text-gray-700">
//         <Bell size={24} />
//         {/* Notification badge */}
//         <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">3</span>
//       </button>
//       <button className="flex items-center bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
//         <Plus size={18} className="mr-2" />
//         Add new product
//       </button>
//     </div>
//   </header>
// );

// export default TopNavbar;


const TopNavbar = ({ title }) => (
    <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 border-b">
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
        <div className="flex items-center space-x-5">
            <button className="relative text-gray-500 hover:text-gray-700"><Bell size={24} /></button>
            <button className="flex items-center bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium"><Plus size={18} className="mr-2" />Add New</button>
        </div>
    </header>
);

export default TopNavbar;
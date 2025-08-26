// src/components/dashboard/DashboardHeader.jsx
import React from 'react';
import { ChevronDown } from 'lucide-react';

const DashboardHeader = () => (
  <div>
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500">An any way to manage sales with care and precision.</p>
      </div>
      <div className="flex items-center space-x-2 px-3 py-1.5 border border-gray-300 rounded-lg bg-white cursor-pointer">
        <span className="text-sm text-gray-700">January 2024 - May 2024</span>
        <ChevronDown size={16} className="text-gray-500" />
      </div>
    </div>
  </div>
);

export default DashboardHeader;

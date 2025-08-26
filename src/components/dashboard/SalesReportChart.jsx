// src/components/dashboard/SalesReportChart.jsx
import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { mockData } from '../../data/mockDashboardData';

const SalesReportChart = () => (
  <div className="bg-white p-5 rounded-xl shadow-lg">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold text-gray-800">Sales Report</h3>
      <MoreHorizontal size={20} className="text-gray-400 cursor-pointer" />
    </div>
    <div className="space-y-3">
      {mockData.salesReportData.map(item => (
        <div key={item.name}>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-gray-700">{item.name}</span>
            <span className="text-sm font-medium text-gray-800">({item.value})</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="h-2.5 rounded-full"
              style={{ width: `${(item.value / 500) * 100}%`, backgroundColor: item.color }} // Assuming max value around 500 for scaling
            ></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default SalesReportChart;

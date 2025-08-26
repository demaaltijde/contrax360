// src/components/dashboard/TotalViewPerformanceChart.jsx
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { mockData } from '../../data/mockDashboardData';

const TotalViewPerformanceChart = () => (
  <div className="bg-white p-5 rounded-xl shadow-lg">
    <h3 className="text-lg font-semibold text-gray-800 mb-1">Total View Performance</h3>
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={mockData.totalViewPerformanceData}
          cx="50%"
          cy="50%"
          innerRadius={50} // Creates the donut hole
          outerRadius={80}
          fill="#8884d8"
          paddingAngle={2} // Small gap between segments
          dataKey="value"
        >
          {mockData.totalViewPerformanceData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
    {/* Centered text inside the donut */}
    <div className="text-center -mt-16 relative z-10"> {/* Adjust margin to overlay text and ensure z-index */}
      <p className="text-xs text-gray-500">Total Count</p>
      <p className="text-3xl font-bold text-gray-800">{mockData.totalViewCount}</p>
    </div>
    <p className="text-xs text-gray-500 text-center mt-8">Here are some tips on how to improve your score.</p>
    <button className="w-full mt-3 py-2.5 bg-transparent border border-sky-600 text-sky-600 hover:bg-sky-50 rounded-lg text-sm font-medium transition-colors">
      Guide Views
    </button>
    <div className="flex justify-around items-center mt-4 text-xs text-gray-500">
      <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-gray-300 mr-1.5"></div>View Count</div>
      <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-green-400 mr-1.5"></div>Percentage</div>
      <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-sky-500 mr-1.5"></div>Sales</div>
    </div>
  </div>
);

export default TotalViewPerformanceChart;

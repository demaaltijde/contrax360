// src/components/dashboard/RevenueChart.jsx
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MoreHorizontal } from 'lucide-react';
import { mockData } from '../../data/mockDashboardData';

const RevenueChart = () => (
  <div className="bg-white p-5 rounded-xl shadow-lg">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold text-gray-800">Revenue</h3>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-green-400 rounded-full"></div>
          <span className="text-xs text-gray-600">Income</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-sky-500 rounded-full"></div>
          <span className="text-xs text-gray-600">Expenses</span>
        </div>
        <MoreHorizontal size={20} className="text-gray-400 cursor-pointer" />
      </div>
    </div>
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={mockData.revenueChartData} barGap={8} barCategoryGap="20%">
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(value) => `$${value/1000}K`} />
        <Tooltip
          cursor={{ fill: 'rgba(239, 246, 255, 0.5)' }} // Light blue transparent fill on hover
          contentStyle={{ backgroundColor: 'white', borderRadius: '0.5rem', borderColor: '#e5e7eb', padding: '8px 12px' }}
          labelStyle={{ fontWeight: 'bold', marginBottom: '4px', color: '#1f2937' }}
          itemStyle={{ fontSize: '12px' }}
        />
        <Bar dataKey="Income" fill="#4ade80" radius={[4, 4, 0, 0]} /> {/* Green color for Income */}
        <Bar dataKey="Expenses" fill="#38bdf8" radius={[4, 4, 0, 0]} /> {/* Sky color for Expenses */}
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export default RevenueChart;

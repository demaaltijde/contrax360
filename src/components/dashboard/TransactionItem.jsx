// src/components/dashboard/TransactionItem.jsx
import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { getTransactionIconElement } from '../../data/mockDashboardData'; // Updated import

const TransactionItem = ({ transaction }) => (
  <div className="flex items-center justify-between py-3 px-1 hover:bg-gray-50 rounded-md">
    <div className="flex items-center space-x-3">
      <div className="p-2 bg-gray-100 rounded-full">
        {getTransactionIconElement(transaction.iconName)}
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800">{transaction.name}</p>
        <p className="text-xs text-gray-500">{transaction.date} <span className="mx-1">•</span> {transaction.identifier}</p>
      </div>
    </div>
    <div className="flex items-center space-x-3">
      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
        transaction.status === 'Completed' ? 'bg-green-100 text-green-700' : 
        transaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
      }`}>
        {transaction.status}
      </span>
      <MoreHorizontal size={20} className="text-gray-400 cursor-pointer" />
    </div>
  </div>
);

export default TransactionItem;

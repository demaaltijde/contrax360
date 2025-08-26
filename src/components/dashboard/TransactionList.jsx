// src/components/dashboard/TransactionList.jsx
import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import TransactionItem from './TransactionItem';
import { mockData } from '../../data/mockDashboardData';

const TransactionList = () => (
  <div className="bg-white p-5 rounded-xl shadow-lg">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold text-gray-800">Transaction</h3>
      <MoreHorizontal size={20} className="text-gray-400 cursor-pointer" />
    </div>
    <div className="space-y-1">
      {mockData.transactions.map(tx => <TransactionItem key={tx.id} transaction={tx} />)}
    </div>
  </div>
);

export default TransactionList;

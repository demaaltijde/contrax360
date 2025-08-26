// src/components/dashboard/MetricCard.jsx
import React from 'react';
import { MoreHorizontal, ExternalLink } from 'lucide-react';

const MetricCard = ({ title, value, description, change, changeType, changeDescription, isDate, actionText, icon }) => (
  <div className="bg-white p-5 rounded-xl  shadow-lg flex flex-col justify-between min-h-[160px]">
    <div>
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        {!isDate && <MoreHorizontal size={20} className="text-gray-400 cursor-pointer" />}
      </div>
      {isDate ? (
        <>
          <p className="text-lg font-semibold text-gray-800 mt-1">{value}</p>
          <p className="text-sm text-gray-700 mt-1">{description}</p>
          <p className={`text-sm font-bold mt-0.5 ${changeType === 'positive' ? 'text-green-500' : changeType === 'negative' ? 'text-red-500' : 'text-sky-600'}`}>
            {change}
          </p>
        </>
      ) : (
        <p className="text-3xl font-bold text-gray-900 my-2">{value}</p>
      )}
    </div>
    <div>
      {isDate && actionText && (
        <a href="#" className="text-sm font-medium text-sky-600 hover:text-sky-700 flex items-center mt-2">
          {actionText} <ExternalLink size={14} className="ml-1" />
        </a>
      )}
      {!isDate && change && changeDescription && (
        <div className="flex items-center text-xs text-gray-500">
          {icon}
          <span className={`ml-1 font-semibold ${changeType === 'positive' ? 'text-green-500' : 'text-red-500'}`}>{change}</span>
          <span className="ml-1">{changeDescription}</span>
        </div>
      )}
    </div>
  </div>
);

export default MetricCard;

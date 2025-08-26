// src/components/dashboard/GuideViews.jsx
import React from 'react';
import { MoreHorizontal } from 'lucide-react';

// Simplified GuideViews component as per the image's visual structure
const GuideViews = () => (
   <div className="bg-white p-5 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-gray-800">Guide Views</h3>
          <MoreHorizontal size={20} className="text-gray-400 cursor-pointer" />
      </div>
      <div className="space-y-2">
          {/* Example progress bar 1 */}
          <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">View Count</span>
              <div className="w-2/5 h-2 bg-gray-200 rounded-full">
                  <div className="w-3/4 h-full bg-sky-500 rounded-full"></div> {/* 75% example */}
              </div>
          </div>
          {/* Example progress bar 2 */}
           <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Percentage Sales</span>
              <div className="w-2/5 h-2 bg-gray-200 rounded-full">
                  <div className="w-1/2 h-full bg-green-500 rounded-full"></div> {/* 50% example */}
              </div>
          </div>
          {/* Add more items if needed, or make this data-driven */}
      </div>
   </div>
);

export default GuideViews;

// src/components/dashboard/LevelUpCta.jsx
import React from 'react';
import { Target } from 'lucide-react';

const LevelUpCta = () => (
  <div className="bg-white p-6 rounded-xl shadow-lg text-center">
    <div className="mx-auto bg-sky-100 rounded-full w-12 h-12 flex items-center justify-center mb-3">
      <Target size={28} className="text-sky-600" />
    </div>
    <h3 className="text-md font-semibold text-gray-800 mb-1">Level up your sales managing to the next level.</h3>
    <p className="text-xs text-gray-500 mb-4">An any way to manage sales with care and precision.</p>
    <button className="w-full py-2.5 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-sm font-medium transition-colors">
      Update to Contrax360+
    </button>
  </div>
);

export default LevelUpCta;

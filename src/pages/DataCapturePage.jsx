// src/components/pages/DataCapturePage.jsx
import React from 'react';
import PageLayout from '../layout/PageLayout'; // Reuse the existing layout
import { UploadCloud } from 'lucide-react';

const DataCapturePage = () => {
  // This is a placeholder form. You would add state and handlers to submit data.
  const handleSubmit = (e) => {
    e.preventDefault();
    // Logic to submit captured data to a backend endpoint
    alert("Data submitted! (Placeholder)");
  };

  return (
    <PageLayout>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800">Contributor Data Capture</h1>
          <p className="text-sm text-gray-500 mb-6">Use this form to add new sales and transaction data.</p>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-white rounded-xl shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="transaction-name" className="text-sm font-bold text-gray-700 block">Transaction Name</label>
                    <input type="text" id="transaction-name" className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500" placeholder="e.g., Premium T-Shirt" />
                </div>
                <div>
                    <label htmlFor="transaction-amount" className="text-sm font-bold text-gray-700 block">Amount (USD)</label>
                    <input type="number" id="transaction-amount" className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500" placeholder="193000" />
                </div>
            </div>
            
            <div>
                <label htmlFor="category" className="text-sm font-bold text-gray-700 block">Category</label>
                <select id="category" className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500">
                    <option>Net Income</option>
                    <option>Total Return</option>
                    <option>New Sales</option>
                </select>
            </div>

            <div>
                 <label className="text-sm font-bold text-gray-700 block">Attach Files</label>
                 <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500 focus-within:outline-none">
                                <span>Upload a file</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button type="submit" className="py-2 px-6 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg">
                    Submit Data
                </button>
            </div>
          </form>
        </div>
      </div>
    </PageLayout>
  );
};

export default DataCapturePage;
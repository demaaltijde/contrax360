import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  Cell
} from "recharts";

const categories = [
  "Labour",
  "Maintenance",
  "Operating Materials",
  "Overheads",
  "Depreciation",
  "Subcontractor",
];

const categoryColors = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7300",
  "#a4de6c",
  "#d0ed57",
];

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      if (typeof bstr !== "string") return;

      const wb = XLSX.read(bstr, { type: "binary" });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const jsonData = XLSX.utils.sheet_to_json(ws, { header: 1 });

      const months = jsonData[0].slice(1);
      const transformed = months.map((month, i) => {
        const entry = { month: i + 1 }; // keep as number
        for (let row = 1; row < jsonData.length; row++) {
          const category = jsonData[row][0];
          entry[category] = jsonData[row][i + 1];
        }
        return entry;
      });

      setData(transformed);
    };

    reader.readAsBinaryString(file);
  };

  const getCategoryTotals = () => {
    return categories.map((cat, index) => {
      const total = data.reduce((sum, entry) => sum + (+entry[cat] || 0), 0);
      return { category: cat, total };
    });
  };

  const getTotalSpend = () => {
    return data.map((d) => {
      let total = 0;
      categories.forEach((cat) => {
        total += +d[cat] || 0;
      });
      return { month: d.month, Total: total };
    });
  };

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const formatMonth = (monthNum) => monthNames[monthNum - 1] || monthNum;

  const formatUSD = (value) => {
    return `$ ${(+value).toLocaleString("en-US")}`;
  };

  const filteredData = selectedCategory
    ? data.map((d) => ({
        month: d.month,
        [selectedCategory]: d[selectedCategory],
      }))
    : data;

  const handleBarClick = (data, index) => {
    const clickedCategory = data.category;
    setSelectedCategory(clickedCategory);
  };

  return (

    
    <div className="p-6 space-y-6">
      <h1 className="text-red-500 text-3xl font-bold">Tailwind Test</h1>

      {/* Upload Card */}
      <div className="bg-white shadow rounded-2xl p-4">
        <h2 className="text-xl font-bold mb-4">Upload Excel File</h2>
        <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} />
      </div>

      {/* Charts Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart Card */}
        <div className="bg-white shadow rounded-2xl p-4">
          <h2 className="text-xl font-bold mb-4">Yearly Spend Per Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={getCategoryTotals()}
              layout="vertical"
              onClick={(e) => handleBarClick(e.activePayload?.[0]?.payload)}
            >
              <XAxis type="number" tickFormatter={formatUSD} />
              <YAxis dataKey="category" type="category" />
              <Tooltip formatter={(value) => formatUSD(value)} />
              <Bar dataKey="total">
                {getCategoryTotals().map((entry, i) => (
                  <Cell
                    key={`cell-${i}`}
                    fill={categoryColors[i % categoryColors.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart Card */}
        <div className="bg-white shadow rounded-2xl p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {selectedCategory
                ? `${selectedCategory} Spend Over Time`
                : "Total Spend Over Time"}
            </h2>
            {selectedCategory && (
              <button
                className="px-4 py-2 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 transition"
                onClick={() => setSelectedCategory(null)}
              >
                Clear Filter
              </button>
            )}
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={selectedCategory ? filteredData : getTotalSpend()}
            >
              <XAxis dataKey="month" tickFormatter={formatMonth} />
              <YAxis tickFormatter={formatUSD} />
              <Tooltip formatter={(value) => formatUSD(value)} />
              <Line
                type="monotone"
                dataKey={selectedCategory || "Total"}
                stroke="#82ca9d"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const AdminReports = () => {
  // Mock data for demonstration
  const revenueData = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 72000 },
  ];

  return (
    <div className="bg-white shadow-sm rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">Reports & Analytics</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="font-semibold mb-4">Monthly Revenue</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="font-semibold mb-4">Flight Performance</h4>
          <p className="text-gray-600">Flight performance analytics will be displayed here.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
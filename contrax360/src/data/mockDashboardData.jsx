// src/data/mockDashboardData.js
import React from 'react';
import { LayoutDashboard, BarChart3, Users, Package, MessageSquare, Repeat, Settings, Shield, MoreHorizontal, Briefcase, Star, CheckCircle, Clock, ExternalLink, TrendingUp, TrendingDown, ShoppingCart, DollarSign, UsersRound, Target, HelpCircle, Zap } from 'lucide-react';

export const mockData = {
  user: {
    name: 'Fandaww Punx',
    email: 'fandaww6@gmail.com',
    avatarUrl: 'https://placehold.co/40x40/A78BFA/FFFFFF?text=FP', // Purple avatar
  },
  sidebarMenu: [
    { id: 'overview', name: 'Overview', icon: <LayoutDashboard size={20} /> },
    { id: 'reportspg', name: 'Reports - Pain/Gain', icon: <BarChart3 size={20} /> },
    { id: 'contractors', name: 'Contractors', icon: <Users size={20} /> },
    // { id: 'product', name: 'Product', icon: <Package size={20} /> },
    // { id: 'messages', name: 'Messages', icon: <MessageSquare size={20} />, count: 13 },
    { id: 'correspondence', name: 'Correspondence', icon: <Repeat size={20} /> },
  ],
  sidebarGeneral: [
    { id: 'settings', name: 'Settings', icon: <Settings size={20} /> },
    { id: 'security', name: 'Security', icon: <Shield size={20} /> },
  ],
  metrics: [
    {
      id: 'update',
      title: 'Update',
      value: 'Feb 12th 2024',
      description: 'Sales revenue increased',
      change: '40% in 1 week',
      isDate: true,
      actionText: 'See Statistics >',
    },
    {
      id: 'netIncome',
      title: 'Net Income',
      value: '$193,000',
      change: '+35%',
      changeDescription: 'from last month',
      changeType: 'positive',
      icon: <TrendingUp size={18} className="text-green-500" />,
    },
    {
      id: 'totalReturn',
      title: 'Total Return',
      value: '$32,000',
      change: '-24%',
      changeDescription: 'from last month',
      changeType: 'negative',
      icon: <TrendingDown size={18} className="text-red-500" />,
    },
  ],
  transactions: [
    { id: 1, iconName: 'ShoppingCart', name: 'Premium T-Shirt', date: 'Jul 12th 2024', status: 'Completed', identifier: 'OJWEJS/ISINC' },
    { id: 2, iconName: 'Zap', name: 'Playstation 5', date: 'Jul 12th 2024', status: 'Pending', identifier: 'OJWEJSTISNC' },
    { id: 3, iconName: 'Package', name: 'Hoodie Gombrong', date: 'Jul 12th 2024', status: 'Pending', identifier: 'OJWE.ISTISNC' },
    { id: 4, iconName: 'ShoppingCart', name: 'iPhone 15 Pro Max', date: 'Jul 12th 2024', status: 'Completed', identifier: 'OJWEISTISNC' },
    { id: 5, iconName: 'Star', name: 'Lotoe', date: 'Jul 12th 2024', status: 'Completed', identifier: 'OJWE.JS7ISNC' },
    { id: 6, iconName: 'Briefcase', name: 'Starbucks', date: 'Jul 12th 2024', status: 'Completed', identifier: 'OJWEJSTISNC' },
    { id: 7, iconName: 'ShoppingCart', name: 'Tinek Detstar T-Shirt', date: 'Jul 12th 2024', status: 'Completed', identifier: 'OJWEJSTISNC' },
  ],
  revenueChartData: [
    { name: 'Jan', Income: 4000, Expenses: 2400 },
    { name: 'Feb', Income: 3000, Expenses: 1398 },
    { name: 'Mar', Income: 2000, Expenses: 9800 },
    { name: 'Apr', Income: 2780, Expenses: 3908 },
    { name: 'May', Income: 1890, Expenses: 4800 },
    { name: 'Jun', Income: 2390, Expenses: 3800 },
  ],
  salesReportData: [
    { name: 'Product Launched', value: 233, color: '#82ca9d' },
    { name: 'Ongoing Product', value: 23, color: '#ffc658' },
    { name: 'Product Sold', value: 482, color: '#8884d8' },
  ],
  totalViewPerformanceData: [
    { name: 'Segment A', value: 565000 * 0.16, color: '#8884d8' }, // 16%
    { name: 'Segment B', value: 565000 * 0.23, color: '#82ca9d' }, // 23%
    { name: 'Segment C', value: 565000 * 0.61, color: '#ffc658' }, // 61% (remaining)
  ],
  totalViewCount: '565K',
};

// Helper to get Lucide icons by name string, or a default
export const getLucideIcon = (iconName, props = {}) => {
  const icons = {
    LayoutDashboard, BarChart3, Users, Package, MessageSquare, Repeat, Settings, Shield,
    MoreHorizontal, Briefcase, Star, CheckCircle, Clock, ExternalLink, TrendingUp,
    TrendingDown, ShoppingCart, DollarSign, UsersRound, Target, HelpCircle, Zap
  };
  const IconComponent = icons[iconName] || HelpCircle; // Default to HelpCircle if not found
  return <IconComponent {...props} />;
};

// Specific for transaction icons based on name from mockData
export const getTransactionIconElement = (iconNameString) => {
    const props = { size: 24 };
    if (iconNameString === 'ShoppingCart') return <ShoppingCart {...props} className="text-blue-500" />;
    if (iconNameString === 'Zap') return <Zap {...props} className="text-purple-500" />;
    if (iconNameString === 'Package') return <Package {...props} className="text-orange-500" />;
    if (iconNameString === 'Star') return <Star {...props} className="text-yellow-400" />;
    if (iconNameString === 'Briefcase') return <Briefcase {...props} className="text-indigo-500" />;
    return <Package {...props} className="text-gray-500" />; // Default
};

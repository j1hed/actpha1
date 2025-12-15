import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Activity, AlertTriangle, Thermometer, Droplet, Bell, Wind, Info, TrendingUp, TrendingDown, X, Calendar, Clock } from "lucide-react";
import './dashboard.css';
import CircularProgress from "../components/ui/CircularProgress";

import Button from "../components/ui/Button";
import useToast from "../components/ui/use-toast";

import {
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
} from "recharts";

// Mock data for charts
const data = [
  { time: "00:00", temperature: 20, humidity: 45 },
  { time: "04:00", temperature: 21, humidity: 48 },
  { time: "08:00", temperature: 22, humidity: 50 },
  { time: "12:00", temperature: 23, humidity: 47 },
  { time: "16:00", temperature: 22, humidity: 46 },
  { time: "20:00", temperature: 21, humidity: 45 },
];

// Mock alerts data
const alerts = [
  {
    id: 1,
    type: "Temperature Alert",
    message: "Lab Room 2 temperature above threshold",
    severity: "high",
    time: "2 minutes ago",
  },
  {
    id: 2,
    type: "Humidity Warning",
    message: "Storage Area humidity below optimal range",
    severity: "medium",
    time: "15 minutes ago",
  },
];

// Mock data for air quality
const airQualityData = {
  value: 85,
  status: "Good",
  lastUpdated: "5 minutes ago"
};

// Enhanced mock data for metrics
const getMetricStatus = (value, type) => {
  switch (type) {
    case 'temperature':
      return {
        status: value > 25 ? 'High' : value < 18 ? 'Low' : 'Normal',
        trend: value > 22 ? 'up' : 'down',
        color: value > 25 ? '#ef4444' : value < 18 ? '#3b82f6' : '#10b981'
      };
    case 'humidity':
      return {
        status: value > 60 ? 'High' : value < 30 ? 'Low' : 'Optimal',
        trend: value > 50 ? 'up' : 'down',
        color: value > 60 ? '#ef4444' : value < 30 ? '#3b82f6' : '#10b981'
      };
    case 'air':
      return {
        status: value > 80 ? 'Excellent' : value > 60 ? 'Good' : value > 40 ? 'Fair' : 'Poor',
        color: value > 80 ? '#10b981' : value > 60 ? '#22c55e' : value > 40 ? '#f59e0b' : '#ef4444'
      };
    default:
      return { status: 'Normal', color: '#10b981' };
  }
};

const MetricCard = ({ icon: Icon, title, value, unit, type, lastUpdated, children }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const status = getMetricStatus(value, type);
  
  return (
    <div 
      className="metric-card"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex items-center gap-3 mb-4">
        <Icon className="h-6 w-6" style={{ color: status.color }} />
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <Info 
          className="h-4 w-4 text-gray-400 cursor-help ml-auto"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        />
      </div>
      <div className="relative">
        {showTooltip && (
          <div className="absolute -top-2 right-0 transform translate-y-[-100%] bg-gray-800 text-white text-sm rounded-lg py-2 px-4 shadow-lg z-10">
            {status.status} Level
            <div className="text-xs text-gray-300 mt-1">Last updated: {lastUpdated}</div>
          </div>
        )}
        {children || (
          <div>
            <div className="metric-value" style={{ color: status.color }}>
              {value}{unit}
              {status.trend && (
                <span className="ml-2">
                  {status.trend === 'up' ? 
                    <TrendingUp className="h-6 w-6 inline-block" /> : 
                    <TrendingDown className="h-6 w-6 inline-block" />
                  }
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2" style={{ color: status.color }}>
              <Activity className="h-4 w-4" />
              <span className="text-sm">{status.status}</span>
            </div>
            <p className="metric-label mt-2">Updated {lastUpdated}</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Mock data for 7-day history
const sevenDayData = [
  { date: "Mon", time: "00:00", temperature: 20, humidity: 45 },
  { date: "Mon", time: "12:00", temperature: 22, humidity: 48 },
  { date: "Tue", time: "00:00", temperature: 21, humidity: 46 },
  { date: "Tue", time: "12:00", temperature: 23, humidity: 49 },
  { date: "Wed", time: "00:00", temperature: 20, humidity: 44 },
  { date: "Wed", time: "12:00", temperature: 24, humidity: 47 },
  { date: "Thu", time: "00:00", temperature: 21, humidity: 45 },
  { date: "Thu", time: "12:00", temperature: 22, humidity: 48 },
  { date: "Fri", time: "00:00", temperature: 20, humidity: 46 },
  { date: "Fri", time: "12:00", temperature: 23, humidity: 50 },
  { date: "Sat", time: "00:00", temperature: 21, humidity: 47 },
  { date: "Sat", time: "12:00", temperature: 22, humidity: 49 },
  { date: "Sun", time: "00:00", temperature: 20, humidity: 45 },
  { date: "Sun", time: "12:00", temperature: 21, humidity: 48 },
];

const ChartModal = ({ isOpen, onClose, title, data, dataKey, color, unit }) => {
  const [timeRange, setTimeRange] = useState('24h');
  
  if (!isOpen) return null;

  const chartData = timeRange === '24h' ? data : sevenDayData;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[90%] max-w-4xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X className="h-6 w-6" />
        </button>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{title}</h2>
        
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setTimeRange('24h')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              timeRange === '24h'
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Clock className="h-4 w-4" />
            24h View
          </button>
          <button
            onClick={() => setTimeRange('7d')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              timeRange === '7d'
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Calendar className="h-4 w-4" />
            7 Days View
          </button>
        </div>

        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey={timeRange === '24h' ? 'time' : 'date'} 
                stroke="#64748b"
                tickFormatter={(value) => {
                  if (timeRange === '7d') {
                    return `${value}`;
                  }
                  return value;
                }}
              />
              <YAxis stroke="#64748b" />
              <Tooltip
                contentStyle={{
                  background: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
                formatter={(value) => [`${value}${unit}`, title]}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                fill={color.replace(')', ', 0.1)')}
                name={title}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Average</p>
              <p className="text-lg font-semibold text-gray-900">
                {Math.round(chartData.reduce((acc, curr) => acc + curr[dataKey], 0) / chartData.length)}
                {unit}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Maximum</p>
              <p className="text-lg font-semibold text-gray-900">
                {Math.max(...chartData.map(item => item[dataKey]))}{unit}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Minimum</p>
              <p className="text-lg font-semibold text-gray-900">
                {Math.min(...chartData.map(item => item[dataKey]))}{unit}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current</p>
              <p className="text-lg font-semibold text-gray-900">
                {chartData[chartData.length - 1][dataKey]}{unit}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { toast } = useToast();
  const alertCount = alerts.length;
  const [selectedChart, setSelectedChart] = useState(null);

  const handleAlertAction = (alert) => {
    toast({
      title: `Acknowledged: ${alert.type}`,
      description: alert.message,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            Dashboard
            <span className="text-sm font-normal text-primary-500 bg-primary-50 px-3 py-1 rounded-full">
              Live Updates
            </span>
          </h1>
          <p className="text-gray-600 mt-1">Monitor your system in real-time</p>
        </div>
        <button className="relative flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-danger-50 hover:border-danger-500 transition-all shadow-sm hover:shadow-md">
          <Bell className="h-5 w-5" />
          <span>Notifications</span>
          {alertCount > 0 && (
            <span className="notification-badge animate-pulse">{alertCount}</span>
          )}
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          icon={Thermometer}
          title="Temperature"
          value={data[data.length - 1].temperature}
          unit="°C"
          type="temperature"
          lastUpdated="just now"
        />

        <MetricCard
          icon={Droplet}
          title="Humidity"
          value={data[data.length - 1].humidity}
          unit="%"
          type="humidity"
          lastUpdated="just now"
        />

        <MetricCard
          icon={Wind}
          title="Air Quality"
          value={airQualityData.value}
          type="air"
          lastUpdated={airQualityData.lastUpdated}
        >
          <div className="flex flex-col items-center">
            <CircularProgress 
              value={airQualityData.value} 
              color={getMetricStatus(airQualityData.value, 'air').color}
              size={100}
            />
            <div className="flex items-center gap-2 mt-4" style={{ color: getMetricStatus(airQualityData.value, 'air').color }}>
              <Activity className="h-4 w-4" />
              <span className="text-sm font-medium">{getMetricStatus(airQualityData.value, 'air').status}</span>
            </div>
          </div>
        </MetricCard>

        <div className="metric-card alert-card">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="h-6 w-6 text-danger-500" />
            <h3 className="font-semibold text-gray-900">Active Alerts</h3>
          </div>
          <div>
            <div className="metric-value text-danger-500">
              {alertCount}
              {alertCount > 0 && <span className="animate-pulse">!</span>}
            </div>
            <div className="flex items-center gap-2 text-danger-500 mt-2">
              <Activity className="h-4 w-4" />
              <span className="text-sm">{alertCount > 0 ? 'Action needed' : 'All clear'}</span>
            </div>
            <p className="metric-label mt-2">
              {alertCount > 0 ? 'Requires attention' : 'No active alerts'}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div 
          className="dashboard-card transform transition-all duration-300 hover:shadow-lg cursor-pointer"
          onClick={() => setSelectedChart('temperature')}
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            Temperature Trends
            <span className="text-sm font-normal text-primary-500 bg-primary-50 px-2 py-1 rounded-full">
              Click for details
            </span>
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="temperature"
                  stroke="#10b981"
                  fill="#dcfce7"
                  name="Temperature (°C)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div 
          className="dashboard-card transform transition-all duration-300 hover:shadow-lg cursor-pointer"
          onClick={() => setSelectedChart('humidity')}
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            Humidity Trends
            <span className="text-sm font-normal text-primary-500 bg-primary-50 px-2 py-1 rounded-full">
              Click for details
            </span>
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="humidity"
                  stroke="#0ea5e9"
                  fill="#e0f2fe"
                  name="Humidity (%)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ChartModal
        isOpen={selectedChart === 'temperature'}
        onClose={() => setSelectedChart(null)}
        title="Temperature History"
        data={data}
        dataKey="temperature"
        color="#10b981"
        unit="°C"
      />

      <ChartModal
        isOpen={selectedChart === 'humidity'}
        onClose={() => setSelectedChart(null)}
        title="Humidity History"
        data={data}
        dataKey="humidity"
        color="#0ea5e9"
        unit="%"
      />

      {/* Alerts Section */}
      <div className="dashboard-card transform transition-all duration-300 hover:shadow-lg">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          Recent Alerts
          {alertCount > 0 && (
            <span className="text-sm font-normal text-danger-500 bg-danger-50 px-2 py-1 rounded-full animate-pulse">
              {alertCount} Active
            </span>
          )}
        </h3>
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex justify-between items-center p-4 bg-danger-50 border border-danger-100 rounded-lg transform transition-all duration-300 hover:scale-102 hover:shadow-md"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AlertTriangle className={`h-5 w-5 ${
                    alert.severity === "high" ? "text-danger-600" : "text-amber-500"
                  }`} />
                  <h4 className="font-semibold text-danger-600">{alert.type}</h4>
                </div>
                <p className="text-danger-500 text-sm">{alert.message}</p>
                <p className="text-gray-500 text-xs">{alert.time}</p>
              </div>
              <button
                onClick={() => handleAlertAction(alert)}
                className="px-4 py-2 text-sm font-medium text-danger-500 bg-white border border-danger-500 rounded-lg hover:bg-danger-50 transition-all duration-300 hover:shadow-md"
              >
                Acknowledge
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

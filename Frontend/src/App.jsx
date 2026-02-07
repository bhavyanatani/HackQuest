import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import RoundHistory from './pages/RoundHistory';
import TariffMatrix from './pages/TariffMatrix';
import AgentLogs from './pages/AgentLogs';
import LiveMessages from './pages/LiveMessages';
import { wsService } from './services/ws';

function App() {
  useEffect(() => {
    // Initialize WebSocket on app mount
    wsService.connect();

    return () => {
      wsService.disconnect();
    };
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rounds" element={<RoundHistory />} />
        <Route path="/tariffs" element={<TariffMatrix />} />
        <Route path="/agents" element={<AgentLogs />} />
        <Route path="/messages" element={<LiveMessages />} />
        <Route path="*" element={<div className="p-8 text-center">404 - Not Found</div>} />
      </Route>
    </Routes>
  );
}

export default App;

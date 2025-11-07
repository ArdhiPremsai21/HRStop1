import React, { useState, useEffect, useCallback } from 'react';
import Button from './ui/Button';
import { ICONS } from '../constants';
import Modal from './ui/Modal';

const API_BASE_URL = 'http://localhost:3001';

type ServerStatus = 'online' | 'offline' | 'loading';
type Stats = Record<string, number>;

interface EndpointCardProps {
    endpoint: string;
    count: number;
    onViewJson: (endpoint: string) => void;
}

const EndpointCard: React.FC<EndpointCardProps> = ({ endpoint, count, onViewJson }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm border flex justify-between items-center">
        <div>
            <p className="font-mono text-sm text-indigo-600 font-semibold">{`/api/${endpoint.replace(/_/g, '-')}`}</p>
            <p className="text-2xl font-bold text-gray-800">{count}</p>
            <p className="text-xs text-gray-500">Records in DB</p>
        </div>
        <Button variant="secondary" onClick={() => onViewJson(endpoint)}>View JSON</Button>
    </div>
);


const BackendDashboard: React.FC = () => {
    const [status, setStatus] = useState<ServerStatus>('loading');
    const [stats, setStats] = useState<Stats | null>(null);
    const [isFetching, setIsFetching] = useState(false);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState('');
    const [modalTitle, setModalTitle] = useState('');

    const fetchData = useCallback(async () => {
        setIsFetching(true);
        setStatus('loading');
        setStats(null);
        try {
            // 1. Health check
            await fetch(API_BASE_URL);
            setStatus('online');

            // 2. Fetch stats
            const statsRes = await fetch(`${API_BASE_URL}/api/stats`);
            const statsData = await statsRes.json();
            setStats(statsData);

        } catch (error) {
            console.error("Backend server is not running or not reachable.", error);
            setStatus('offline');
        } finally {
            setIsFetching(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleViewJson = async (endpoint: string) => {
        const apiEndpoint = endpoint.replace(/_/g, '-');
        setModalTitle(`JSON Data for /api/${apiEndpoint}`);
        setModalContent('Loading...');
        setIsModalOpen(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/${apiEndpoint}`);
            const data = await res.json();
            setModalContent(JSON.stringify(data, null, 2));
        } catch (error) {
            setModalContent('Error fetching data. Is the server running?');
        }
    };


    return (
        <div className="container mx-auto space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <span className={`h-4 w-4 rounded-full ${status === 'online' ? 'bg-green-500' : status === 'offline' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">Server Status: <span className="capitalize">{status}</span></h2>
                        <p className="text-sm text-gray-500">Node.js Express Server with MySQL at <code>{API_BASE_URL}</code></p>
                    </div>
                </div>
                <Button onClick={fetchData} disabled={isFetching}>
                    {isFetching ? 'Refreshing...' : <>{ICONS.refresh} <span className='ml-2'>Refresh Data</span></>}
                </Button>
            </div>

            {status === 'offline' && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
                    <h3 className="font-bold text-red-800">Server is Offline</h3>
                    <p className="text-sm text-red-700 mt-1">
                        Could not connect to the backend. To set up the database and run the server, please follow these steps:
                    </p>
                     <ol className="list-decimal list-inside mt-2 text-sm text-red-700 space-y-2">
                        <li>Ensure you have a MySQL server running on your local machine.</li>
                        <li>Log in to MySQL and create the database: <code className="bg-red-100 p-1 rounded font-mono">CREATE DATABASE hrstop_db;</code></li>
                        <li>Select the database: <code className="bg-red-100 p-1 rounded font-mono">USE hrstop_db;</code></li>
                        <li>Run the <code className="bg-red-100 p-1 rounded font-mono">backend/schema.sql</code> script to create tables and import data. You can paste its content into a MySQL client or run a command like: <code className="block mt-1 bg-red-100 p-1 rounded font-mono text-xs">mysql -u your_user -p hrstop_db &lt; backend/schema.sql</code></li>
                        <li>A default <code className="bg-red-100 p-1 rounded font-mono">backend/.env</code> file has been created. <strong>Check the <code className="bg-red-100 p-1 rounded font-mono">DB_PASSWORD</code></strong> and update it to match your local MySQL password if needed.</li>
                        <li>Navigate to the <code className="bg-red-100 p-1 rounded font-mono">backend</code> folder in your terminal and run the server:</li>
                    </ol>
                    <code className="block bg-gray-800 text-white p-3 rounded-md mt-2 text-sm font-mono">
                        <div>$ npm install</div>
                        <div>$ npm run dev</div>
                    </code>
                </div>
            )}
            
            {status === 'online' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {stats ? (
                            Object.entries(stats).map(([endpoint, count]) => (
                                <EndpointCard key={endpoint} endpoint={endpoint} count={count} onViewJson={endpoint}/>
                            ))
                        ) : (
                            <p>Loading stats...</p>
                        )}
                    </div>

                    <div className="bg-white p-4 rounded-lg shadow-sm border">
                        <h3 className="font-semibold text-gray-800 mb-2">Simulated Request Log</h3>
                        <div className="bg-gray-800 text-white font-mono text-xs rounded-md p-4 h-48 overflow-y-auto">
                            <p><span className="text-green-400">GET</span> /api/stats - 200 OK - 5ms</p>
                            <p><span className="text-green-400">GET</span> /api/employees - 200 OK - 8ms</p>
                            <p><span className="text-green-400">GET</span> /api/assets - 200 OK - 6ms</p>
                            <p><span className="text-yellow-400">PUT</span> /api/assets/asset-001 - 200 OK - 15ms</p>
                            <p><span className="text-red-400">GET</span> /api/non-existent - 404 Not Found - 2ms</p>
                             <p><span className="text-green-400">GET</span> /api/leave-requests - 200 OK - 7ms</p>
                        </div>
                    </div>
                </>
            )}

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalTitle}>
                <pre className="bg-gray-900 text-white p-4 rounded-md text-xs max-h-96 overflow-auto">
                    <code>
                        {modalContent}
                    </code>
                </pre>
                <div className="mt-4 pt-4 border-t flex justify-end">
                    <Button onClick={() => setIsModalOpen(false)}>Close</Button>
                </div>
            </Modal>
        </div>
    );
};

export default BackendDashboard;
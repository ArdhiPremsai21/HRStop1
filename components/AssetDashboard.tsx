import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Asset, Employee, AssetStatus } from '../types';
import AssetTable from './AssetTable';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import AssetModal from './AssetModal';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';

const API_URL = 'http://localhost:3001/api';

const AssetDashboard: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AssetStatus | 'all'>('all');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [assetsRes, employeesRes] = await Promise.all([
        fetch(`${API_URL}/assets`),
        fetch(`${API_URL}/employees`),
      ]);
      const assetsData = await assetsRes.json();
      const employeesData = await employeesRes.json();
      setAssets(assetsData);
      setEmployees(employeesData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      // Handle error state in UI
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const userVisibleAssets = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.userRole) {
      case 'Super Admin':
      case 'Admin':
        return assets;
      case 'Manager':
        const teamIds = employees.filter(e => e.managerId === currentUser.id).map(e => e.id);
        return assets.filter(a => a.assignedTo === currentUser.id || teamIds.includes(a.assignedTo || ''));
      case 'Employee':
        return assets.filter(a => a.assignedTo === currentUser.id);
      default:
        return [];
    }
  }, [assets, currentUser, employees]);

  const stats = useMemo(() => {
    const total = userVisibleAssets.length;
    const assigned = userVisibleAssets.filter(a => a.status === AssetStatus.Assigned).length;
    const available = userVisibleAssets.filter(a => a.status === AssetStatus.Available).length;
    const inRepair = userVisibleAssets.filter(a => a.status === AssetStatus.InRepair).length;
    return { total, assigned, available, inRepair };
  }, [userVisibleAssets]);

  const filteredAssets = useMemo(() => {
    return userVisibleAssets.filter(asset => {
      const employee = employees.find(e => e.id === asset.assignedTo);
      const matchesSearch =
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee?.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = statusFilter === 'all' || asset.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [userVisibleAssets, searchTerm, statusFilter, employees]);

  const handleViewDetails = useCallback((asset: Asset) => {
    setSelectedAsset(asset);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedAsset(null);
  }, []);

  const handleAddNewAsset = useCallback(() => {
    setSelectedAsset({
      id: '', // Empty ID signifies a new asset
      name: '',
      model: '',
      serialNumber: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      warrantyEndDate: '',
      status: AssetStatus.Available,
      condition: 'New',
      imageUrl: `https://picsum.photos/seed/${Math.random()}/400/300`,
    });
    setIsModalOpen(true);
  }, []);

  const handleSaveAsset = useCallback(async (assetToSave: Asset) => {
    const isNew = !assetToSave.id;
    const method = isNew ? 'POST' : 'PUT';
    const url = isNew ? `${API_URL}/assets` : `${API_URL}/assets/${assetToSave.id}`;

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assetToSave),
      });
      const savedAsset = await response.json();

      if (isNew) {
        setAssets(prevAssets => [...prevAssets, savedAsset]);
      } else {
        setAssets(prevAssets =>
          prevAssets.map(asset =>
            asset.id === savedAsset.id ? savedAsset : asset
          )
        );
      }
    } catch (error) {
        console.error("Failed to save asset:", error);
    }

    handleCloseModal();
  }, [handleCloseModal]);
  
  if (isLoading) {
    return <div>Loading assets...</div>
  }

  return (
    <div className="container mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Assets" value={stats.total} icon={ICONS.assets} color="bg-blue-100 text-blue-600" />
        <StatCard title="Assigned" value={stats.assigned} icon={ICONS.employees} color="bg-green-100 text-green-600" />
        <StatCard title="Available" value={stats.available} icon={ICONS.laptop} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="In Repair" value={stats.inRepair} icon={ICONS.settings} color="bg-red-100 text-red-600" />
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-1/3">
            <Input 
                icon={ICONS.search}
                type="text"
                placeholder="Search by name, S/N, or user..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex items-center space-x-2">
            <select
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as AssetStatus | 'all')}
            >
                <option value="all">All Statuses</option>
                {Object.values(AssetStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
        </div>
        {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
            <Button variant="primary" onClick={handleAddNewAsset}>
                {ICONS.plus}
                <span className="ml-2">Add Asset</span>
            </Button>
        )}
      </div>

      <AssetTable assets={filteredAssets} employees={employees} onViewDetails={handleViewDetails} />
      
      <AssetModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        asset={selectedAsset}
        employees={employees}
        onSave={handleSaveAsset}
      />
    </div>
  );
};

export default AssetDashboard;
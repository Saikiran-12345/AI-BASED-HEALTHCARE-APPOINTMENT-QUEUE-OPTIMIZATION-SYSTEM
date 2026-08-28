import React, { useState, useEffect } from 'react';
import { clinicSettingApi } from '../../services/clinicSettingApi';
import { Settings, Save } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const ClinicSettings: React.FC = () => {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [editTarget, setEditTarget] = useState<any>(null);
  const [editValue, setEditValue] = useState('');

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await clinicSettingApi.list();
      setSettings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (id: number) => {
    if (!editValue.trim()) return;
    try {
      await clinicSettingApi.update(id, { ...editTarget, value: editValue });
      setEditTarget(null);
      fetchSettings();
    } catch (e) {
      alert("Failed to save setting configuration.");
    }
  };

  const columns = [
    { header: 'Config Key', accessor: (s: any) => <strong>{s.key}</strong> },
    { header: 'Description', accessor: (s: any) => s.description },
    {
      header: 'Value',
      accessor: (s: any) => {
        if (editTarget?.id === s.id) {
          return (
            <input 
              type="text" 
              className="form-control" 
              value={editValue} 
              onChange={(e) => setEditValue(e.target.value)} 
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }} 
            />
          );
        }
        return <code style={{ backgroundColor: '#f1f5f9', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{s.value}</code>;
      }
    }
  ];

  if (loading && settings.length === 0) return <LoadingState message="Loading clinic global settings..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Global System Configurations</h2>
          <p>Edit global operational parameters, slot margins, and clinic settings variables.</p>
        </div>
      </div>

      <DataTable
        data={settings}
        columns={columns}
        actions={(s) => {
          if (editTarget?.id === s.id) {
            return (
              <>
                <button className="btn btn-outline btn-sm" onClick={() => setEditTarget(null)}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={() => handleSave(s.id)}>
                  <Save size={14} /> Save
                </button>
              </>
            );
          }
          return (
            <button className="btn btn-outline btn-sm" onClick={() => { setEditTarget(s); setEditValue(s.value); }}>
              Configure
            </button>
          );
        }}
        emptyMessage="No setting keys configured in clinic settings database."
      />
    </div>
  );
};
export default ClinicSettings;

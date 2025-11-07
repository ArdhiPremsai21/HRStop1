import React, { useState, useEffect } from 'react';
import { Employee, AttendanceRecord, AttendanceStatus } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';

interface AttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: AttendanceRecord) => void;
  date: string;
  employee?: Employee;
  existingRecord: AttendanceRecord | null;
  isOnLeave: boolean;
}

const AttendanceModal: React.FC<AttendanceModalProps> = ({ isOpen, onClose, onSave, date, employee, existingRecord, isOnLeave }) => {
  const [status, setStatus] = useState<AttendanceStatus>(AttendanceStatus.Present);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (existingRecord) {
      setStatus(existingRecord.status);
      setNotes(existingRecord.notes || '');
    } else {
      setStatus(AttendanceStatus.Present);
      setNotes('');
    }
  }, [existingRecord]);

  const handleSave = () => {
    if (!employee) return;
    const newRecord: AttendanceRecord = {
      id: existingRecord?.id || `att-${employee.id}-${date}`,
      employeeId: employee.id,
      date,
      status,
      notes,
    };
    onSave(newRecord);
  };
  
  if (!isOpen || !employee) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Attendance for ${employee.name} on ${date}`}>
      <div className="space-y-4">
        {isOnLeave ? (
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-md text-center">
                <p className="font-semibold text-purple-800">This employee is on approved leave.</p>
                <p className="text-sm text-purple-700">Attendance status cannot be modified.</p>
            </div>
        ) : (
            <>
                <Select
                    label="Status"
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
                >
                    <option value={AttendanceStatus.Present}>Present</option>
                    <option value={AttendanceStatus.Absent}>Absent</option>
                    <option value={AttendanceStatus.HalfDay}>Half Day</option>
                </Select>
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                    <textarea 
                        id="notes" 
                        value={notes} 
                        onChange={e => setNotes(e.target.value)}
                        rows={3} 
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
            </>
        )}
      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        {!isOnLeave && (
            <Button variant="primary" onClick={handleSave}>Save Changes</Button>
        )}
      </div>
    </Modal>
  );
};

export default AttendanceModal;
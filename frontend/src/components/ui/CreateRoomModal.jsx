import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import apiService from '../../services/apiService';
import Button from './Button';
import Input from './Input';
import Modal from './Modal';

const CreateRoomModal = ({ isOpen, onClose, onRoomCreated }) => {
  const [roomName, setRoomName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!roomName.trim()) {
      setError('Room name is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const roomData = {
        name: roomName.trim(),
        description: `Room created by ${new Date().toLocaleString()}`
      };

      const result = await apiService.createRoom(roomData);

      if (result && result.success && result.room) {
        toast.success('🎉 Room created successfully!');
        onRoomCreated(result.room);
        handleClose();
      } else {
        throw new Error('Failed to create room');
      }
    } catch (error) {
      setError(error.message || 'Failed to create room. Please try again.');
      toast.error('Failed to create room');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setRoomName('');
      setError('');
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New Room"
      icon={(props) => (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      )}
      iconRotation={-5}
    >
      <p className="text-cinema-silver/70 text-sm">Set up your virtual hangout space</p>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Room Name"
          placeholder="Enter room name..."
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          error={error}
          disabled={isLoading}
          required
        />

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            variant="glow"
            type="submit"
            loading={isLoading}
            disabled={!roomName.trim() || isLoading}
            className="flex-1"
          >
            {isLoading ? 'Creating...' : 'Create Room'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateRoomModal;
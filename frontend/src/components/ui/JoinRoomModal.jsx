import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import apiService from '../../services/apiService';
import Button from './Button';
import Input from './Input';
import Modal from './Modal';

const JoinRoomModal = ({ isOpen, onClose, onRoomJoined }) => {
  const [roomId, setRoomId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!roomId.trim()) {
      setError('Room ID is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await apiService.joinRoom(roomId.trim());

      if (result && result.success && result.room) {
        toast.success('🎉 Successfully joined the room!');
        onRoomJoined(result.room);
        handleClose();
      } else {
        throw new Error('Failed to join room');
      }
    } catch (error) {
      setError(error.message || 'Failed to join room. Please check the Room ID and try again.');
      toast.error('Failed to join room');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setRoomId('');
      setError('');
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Join Room"
      icon={(props) => (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      )}
      iconBgColor="from-cinema-blue-bright to-cinema-purple-soft"
      iconRotation={5}
    >
      <p className="text-cinema-silver/70 text-sm">Enter the room ID to join an existing session</p>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Room ID"
          placeholder="Enter room ID..."
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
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
            disabled={!roomId.trim() || isLoading}
            className="flex-1"
          >
            {isLoading ? 'Joining...' : 'Join Room'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default JoinRoomModal;
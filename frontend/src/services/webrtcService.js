class WebRTCService {
  constructor() {
    this.localStream = null;
    this.peers = new Map();
    this.config = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };
  }

  async getDisplayMedia() {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      this.localStream = stream;
      return stream;
    } catch (error) {
      throw new Error('Failed to start screen sharing');
    }
  }

  async getUserMedia(constraints = { video: true, audio: true }) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.localStream = stream;
      return stream;
    } catch (error) {
      throw new Error('Failed to access camera/microphone');
    }
  }

  createPeerConnection(remoteId) {
    const peer = new RTCPeerConnection(this.config);

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        peer.addTrack(track, this.localStream);
      });
    }

    peer.ontrack = (event) => {
      const [remoteStream] = event.streams;
      this.onRemoteStream && this.onRemoteStream(remoteId, remoteStream);
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        this.onIceCandidate && this.onIceCandidate(remoteId, event.candidate);
      }
    };

    peer.onconnectionstatechange = () => {
      this.onConnectionStateChange && this.onConnectionStateChange(remoteId, peer.connectionState);
    };

    this.peers.set(remoteId, peer);
    return peer;
  }

  async createOffer(remoteId) {
    const peer = this.peers.get(remoteId);
    if (!peer) throw new Error('Peer not found');

    const offer = await peer.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true
    });

    await peer.setLocalDescription(offer);
    return offer;
  }

  async createAnswer(remoteId, offer) {
    const peer = this.peers.get(remoteId);
    if (!peer) throw new Error('Peer not found');

    await peer.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);
    return answer;
  }

  async handleAnswer(remoteId, answer) {
    const peer = this.peers.get(remoteId);
    if (!peer) throw new Error('Peer not found');

    await peer.setRemoteDescription(new RTCSessionDescription(answer));
  }

  async addIceCandidate(remoteId, candidate) {
    const peer = this.peers.get(remoteId);
    if (!peer) throw new Error('Peer not found');

    await peer.addIceCandidate(new RTCIceCandidate(candidate));
  }

  toggleAudioTrack(enabled) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  toggleVideoTrack(enabled) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  stopLocalStream() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
  }

  closePeerConnection(remoteId) {
    const peer = this.peers.get(remoteId);
    if (peer) {
      peer.close();
      this.peers.delete(remoteId);
    }
  }

  closeAllConnections() {
    this.peers.forEach((peer, remoteId) => {
      this.closePeerConnection(remoteId);
    });
    this.stopLocalStream();
  }

  onRemoteStream = null;
  onIceCandidate = null;
  onConnectionStateChange = null;
}

export default new WebRTCService();

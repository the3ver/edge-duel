window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const PEER_PREFIX = 'edgeduel-v28-room-';

  class RemoteInputAdapter {
    constructor() {
      this.actionsDown = {};
      this.actionsPressed = {};
    }

    applyPacket(downMap, pressedMap) {
      this.actionsDown = downMap || {};
      if (pressedMap) {
        for (const [k, v] of Object.entries(pressedMap)) {
          if (v) this.actionsPressed[k] = true;
        }
      }
    }

    clearPressed() {
      this.actionsPressed = {};
    }

    bindControls(controls) {
      this.controls = controls;
    }

    findAction(codes) {
      if (!this.controls || !codes || codes.length === 0) return null;
      const target = codes[0];
      for (const [act, list] of Object.entries(this.controls)) {
        if (list && list[0] === target) return act;
      }
      return null;
    }

    isDown(codes) {
      const act = this.findAction(codes);
      return !!(act && this.actionsDown[act]);
    }

    wasPressed(codes) {
      const act = this.findAction(codes);
      return !!(act && this.actionsPressed[act]);
    }
  }

  function randomRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  class OnlineClient {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.ws = null;
      this.peer = null;
      this.peerConn = null;
      this.transport = null; // 'ws' | 'peerjs'
      this.connected = false;
      this.role = null; // 'host' | 'guest'
      this.roomCode = null;
      this.peerConnected = false;
      this.pingMs = null;
      this.pingTimer = null;
      this.remoteInput = new RemoteInputAdapter();
    }

    isHostedOverHttp() {
      return window.location.protocol === 'http:' || window.location.protocol === 'https:';
    }

    isStaticHost() {
      return window.location.hostname.endsWith('github.io') || window.location.hostname.endsWith('pages.dev') || window.location.hostname.endsWith('netlify.app') || window.location.hostname.endsWith('vercel.app');
    }

    getWsUrl() {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${window.location.host}/ws`;
    }

    getInviteUrl() {
      if (!this.roomCode) return '';
      const url = new URL(window.location.href);
      url.searchParams.set('room', this.roomCode);
      return url.toString();
    }

    startPing() {
      this.stopPing();
      this.pingTimer = setInterval(() => {
        if (this.connected) this.send({ type: 'ping', t: performance.now() });
      }, 2500);
    }

    stopPing() {
      if (this.pingTimer) {
        clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
    }

    send(obj) {
      if (this.transport === 'peerjs') {
        if (this.peerConn && this.peerConn.open) {
          try {
            this.peerConn.send(obj);
          } catch (_) {}
        }
        return;
      }
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(obj));
      }
    }

    // --- PeerJS WebRTC mode (works 100% serverless on GitHub Pages!) ---
    createPeerRoom() {
      if (typeof window.Peer === 'undefined') {
        if (this.cb.onError) this.cb.onError('PeerJS wird geladen – bitte in 2 Sekunden erneut klicken.');
        return;
      }
      this.leaveRoom();
      const code = randomRoomCode();
      this.transport = 'peerjs';
      const peer = new window.Peer(PEER_PREFIX + code);
      this.peer = peer;

      peer.on('open', () => {
        this.connected = true;
        this.role = 'host';
        this.roomCode = code;
        this.peerConnected = false;
        if (this.cb.onStatus) this.cb.onStatus();
      });

      peer.on('connection', (conn) => {
        this.peerConn = conn;
        conn.on('open', () => {
          this.peerConnected = true;
          this.startPing();
          if (this.cb.onPeerJoined) this.cb.onPeerJoined();
          if (this.cb.onStatus) this.cb.onStatus();
        });
        conn.on('data', (data) => this.handleMessage(data));
        conn.on('close', () => {
          this.peerConnected = false;
          this.stopPing();
          if (this.cb.onError) this.cb.onError('Gegner hat den Raum verlassen.');
          if (this.cb.onStatus) this.cb.onStatus();
        });
      });

      peer.on('error', (err) => {
        if (err && err.type === 'unavailable-id') {
          this.createPeerRoom();
          return;
        }
        if (this.cb.onError) this.cb.onError('Online-Raum Fehler: ' + (err.message || err.type || 'Unbekannt'));
      });
    }

    joinPeerRoom(code) {
      if (typeof window.Peer === 'undefined') {
        setTimeout(() => this.joinPeerRoom(code), 400);
        return;
      }
      const clean = String(code || '').trim().toUpperCase();
      if (!clean) return;
      this.leaveRoom();
      this.transport = 'peerjs';
      const peer = new window.Peer();
      this.peer = peer;

      peer.on('open', () => {
        this.connected = true;
        const conn = peer.connect(PEER_PREFIX + clean, { reliable: true });
        this.peerConn = conn;
        conn.on('open', () => {
          this.role = 'guest';
          this.roomCode = clean;
          this.peerConnected = true;
          this.startPing();
          if (this.cb.onJoined) this.cb.onJoined({ code: clean, role: 'guest' });
          if (this.cb.onStatus) this.cb.onStatus();
        });
        conn.on('data', (data) => this.handleMessage(data));
        conn.on('close', () => {
          this.peerConnected = false;
          this.stopPing();
          if (this.cb.onError) this.cb.onError('Verbindung zum Host getrennt.');
          if (this.cb.onStatus) this.cb.onStatus();
        });
      });

      peer.on('error', () => {
        if (this.cb.onError) this.cb.onError(`Raum "${clean}" nicht gefunden oder nicht erreichbar.`);
      });
    }

    connectWs(onOpen, onFallbackPeer) {
      if (this.isStaticHost() || !this.isHostedOverHttp()) {
        onFallbackPeer();
        return;
      }
      if (this.transport === 'ws' && this.ws && this.ws.readyState === WebSocket.OPEN) {
        if (onOpen) onOpen();
        return;
      }
      let opened = false;
      try {
        const ws = new WebSocket(this.getWsUrl());
        this.ws = ws;
        this.transport = 'ws';

        ws.addEventListener('open', () => {
          opened = true;
          this.connected = true;
          this.startPing();
          if (onOpen) onOpen();
        });

        ws.addEventListener('message', (ev) => {
          try {
            this.handleMessage(JSON.parse(ev.data));
          } catch (_) {}
        });

        ws.addEventListener('close', () => {
          if (!opened) {
            onFallbackPeer();
            return;
          }
          this.connected = false;
          this.peerConnected = false;
          this.stopPing();
          if (this.cb.onStatus) this.cb.onStatus();
        });

        ws.addEventListener('error', () => {
          if (!opened) onFallbackPeer();
        });
      } catch (_) {
        onFallbackPeer();
      }
    }

    createRoom() {
      this.connectWs(
        () => this.send({ type: 'create' }),
        () => this.createPeerRoom()
      );
    }

    joinRoom(code) {
      const clean = String(code || '').trim().toUpperCase();
      if (!clean) return;
      this.connectWs(
        () => this.send({ type: 'join', code: clean }),
        () => this.joinPeerRoom(clean)
      );
    }

    leaveRoom() {
      this.stopPing();
      if (this.transport === 'ws' && this.connected) {
        this.send({ type: 'leave' });
      }
      if (this.peerConn) {
        try {
          this.peerConn.close();
        } catch (_) {}
        this.peerConn = null;
      }
      if (this.peer) {
        try {
          this.peer.destroy();
        } catch (_) {}
        this.peer = null;
      }
      this.role = null;
      this.roomCode = null;
      this.peerConnected = false;
      if (this.cb.onStatus) this.cb.onStatus();
    }

    handleMessage(msg) {
      if (!msg || typeof msg.type !== 'string') return;
      if (msg.type === 'ping') {
        this.send({ type: 'pong', t: msg.t });
        return;
      }
      if (msg.type === 'pong') {
        this.pingMs = Math.max(1, Math.round(performance.now() - msg.t));
        if (this.cb.onStatus) this.cb.onStatus();
        return;
      }
      if (msg.type === 'created') {
        this.role = 'host';
        this.roomCode = msg.code;
        this.peerConnected = false;
        if (this.cb.onStatus) this.cb.onStatus();
        return;
      }
      if (msg.type === 'joined') {
        this.role = 'guest';
        this.roomCode = msg.code;
        this.peerConnected = true;
        if (this.cb.onJoined) this.cb.onJoined(msg);
        if (this.cb.onStatus) this.cb.onStatus();
        return;
      }
      if (msg.type === 'peerJoined') {
        this.peerConnected = true;
        if (this.cb.onPeerJoined) this.cb.onPeerJoined();
        if (this.cb.onStatus) this.cb.onStatus();
        return;
      }
      if (msg.type === 'peerLeft') {
        this.peerConnected = false;
        if (this.cb.onError) this.cb.onError(msg.reason || 'Gegner getrennt.');
        if (this.cb.onStatus) this.cb.onStatus();
        return;
      }
      if (msg.type === 'error') {
        if (this.cb.onError) this.cb.onError(msg.message || 'Online-Fehler');
        return;
      }
      if (msg.type === 'input') {
        this.remoteInput.applyPacket(msg.down, msg.pressed);
        return;
      }
      if (msg.type === 'state') {
        if (this.cb.onState) this.cb.onState(msg.state);
        return;
      }
      if (msg.type === 'meta') {
        if (this.cb.onMeta) this.cb.onMeta(msg);
        return;
      }
      if (msg.type === 'banner') {
        if (this.cb.onBanner) this.cb.onBanner(msg);
        return;
      }
      if (msg.type === 'matchEnd') {
        if (this.cb.onMatchEnd) this.cb.onMatchEnd(msg);
      }
    }
  }

  ns.OnlineClient = OnlineClient;
})(window.EdgeDuel);

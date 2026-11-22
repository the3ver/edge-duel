const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// --- Minimal RFC 6455 WebSocket framing (zero dependencies) ---
function wsSend(socket, obj) {
  if (!socket || socket.destroyed || !socket.writable) return;
  const payload = Buffer.from(JSON.stringify(obj), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  try {
    socket.write(Buffer.concat([header, payload]));
  } catch (_) {}
}

function wsSendPong(socket, data) {
  if (!socket || socket.destroyed || !socket.writable) return;
  const len = data.length;
  const header = Buffer.alloc(2);
  header[0] = 0x8a;
  header[1] = len & 0x7f;
  try {
    socket.write(Buffer.concat([header, data.subarray(0, 125)]));
  } catch (_) {}
}

function attachWsDecoder(socket, onMessage, onClose) {
  let buffer = Buffer.alloc(0);

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length >= 2) {
      const firstByte = buffer[0];
      const secondByte = buffer[1];
      const opcode = firstByte & 0x0f;
      const masked = (secondByte & 0x80) !== 0;
      let payloadLen = secondByte & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buffer.length < 4) return;
        payloadLen = buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buffer.length < 10) return;
        payloadLen = Number(buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buffer.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? buffer.subarray(offset, offset + 4) : null;
      const payloadStart = offset + maskLen;
      const payload = Buffer.from(buffer.subarray(payloadStart, payloadStart + payloadLen));
      buffer = buffer.subarray(payloadStart + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < payload.length; i++) {
          payload[i] ^= maskKey[i & 3];
        }
      }

      if (opcode === 0x8) {
        socket.end();
        return;
      }
      if (opcode === 0x9) {
        wsSendPong(socket, payload);
        continue;
      }
      if (opcode === 0x1) {
        try {
          onMessage(JSON.parse(payload.toString('utf8')));
        } catch (_) {}
      }
    }
  });

  socket.on('close', onClose);
  socket.on('error', onClose);
}

// --- Rooms ---
const rooms = new Map(); // code -> { host: socket, guest: socket|null }

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function leaveRoom(client) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  if (room) {
    if (room.host === client.socket) {
      if (room.guest) wsSend(room.guest, { type: 'peerLeft', reason: 'Host hat den Raum verlassen' });
      rooms.delete(client.roomCode);
    } else if (room.guest === client.socket) {
      room.guest = null;
      if (room.host) wsSend(room.host, { type: 'peerLeft', reason: 'Gegner hat den Raum verlassen' });
    }
  }
  client.roomCode = null;
  client.role = null;
}

// --- HTTP Static File Server ---
const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(urlObj.pathname);
  if (pathname === '/' || pathname === '') pathname = '/index.html';

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
      return res.end('404 Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

// --- WebSocket Upgrade ---
server.on('upgrade', (req, socket) => {
  socket.setNoDelay(true);
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }
  const accept = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  const client = { socket, roomCode: null, role: null };

  attachWsDecoder(
    socket,
    (msg) => {
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'ping') {
        wsSend(socket, { type: 'pong', t: msg.t });
        return;
      }

      if (msg.type === 'create') {
        leaveRoom(client);
        const code = generateRoomCode();
        rooms.set(code, { host: socket, guest: null });
        client.roomCode = code;
        client.role = 'host';
        wsSend(socket, { type: 'created', code, role: 'host' });
        return;
      }

      if (msg.type === 'join') {
        leaveRoom(client);
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          wsSend(socket, { type: 'error', message: `Raum "${code}" nicht gefunden.` });
          return;
        }
        if (room.guest) {
          wsSend(socket, { type: 'error', message: `Raum "${code}" ist bereits voll.` });
          return;
        }
        room.guest = socket;
        client.roomCode = code;
        client.role = 'guest';
        wsSend(socket, { type: 'joined', code, role: 'guest' });
        wsSend(room.host, { type: 'peerJoined', code });
        return;
      }

      if (msg.type === 'leave') {
        leaveRoom(client);
        return;
      }

      // Relay game messages to the other player in the room
      const room = client.roomCode ? rooms.get(client.roomCode) : null;
      if (!room) return;
      const peer = client.role === 'host' ? room.guest : room.host;
      if (peer) wsSend(peer, msg);
    },
    () => leaveRoom(client)
  );
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`EDGE DUEL Server läuft auf: http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const net of list || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`LAN-Link (im selben WLAN): http://${net.address}:${PORT}`);
      }
    }
  }
});

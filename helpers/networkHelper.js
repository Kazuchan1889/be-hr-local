const os = require('os');

/**
 * Get current local IP address
 * Returns the first non-internal IPv4 address found
 */
function getCurrentLocalIP() {
  const interfaces = os.networkInterfaces();
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (127.0.0.1) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  
  // Fallback to localhost if no external IP found
  return '127.0.0.1';
}

/**
 * Get all local IP addresses
 */
function getAllLocalIPs() {
  const interfaces = os.networkInterfaces();
  const addresses = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({
          name: name,
          address: iface.address,
          netmask: iface.netmask,
          mac: iface.mac
        });
      }
    }
  }

  return addresses;
}

/**
 * Get preferred local IP (prioritize certain network names)
 */
function getPreferredLocalIP() {
  const interfaces = os.networkInterfaces();
  
  // Priority order: Ethernet, Wi-Fi, then others
  const priorities = ['Ethernet', 'Wi-Fi', 'eth0', 'wlan0'];
  
  // Try to find preferred interface first
  for (const priority of priorities) {
    if (interfaces[priority]) {
      for (const iface of interfaces[priority]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  }
  
  // Fallback to first available IP
  return getCurrentLocalIP();
}

module.exports = {
  getCurrentLocalIP,
  getAllLocalIPs,
  getPreferredLocalIP
};


const db = require('../models');
const os = require('os');

// Helper: Get local IP addresses
function getLocalIPAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (i.e. 127.0.0.1) and non-IPv4 addresses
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

// Helper: Get server info
function getServerInfo(req) {
  const localIPs = getLocalIPAddresses();
  const protocol = req.protocol;
  const port = process.env.PORT || 4000;
  
  return {
    localIPs: localIPs.map(ip => ip.address),
    suggestedCallbackUrl: localIPs.length > 0 
      ? `http://${localIPs[0].address}:${port}/api/device/scan`
      : `http://YOUR_IP:${port}/api/device/scan`,
    serverPort: port,
    protocol: protocol
  };
}

// GET /api/device-config/network-info
// Get network information and suggested callback URL
const getNetworkInfo = async (req, res) => {
  try {
    const localIPs = getLocalIPAddresses();
    const serverInfo = getServerInfo(req);
    
    res.json({
      success: true,
      data: {
        localIPs: localIPs,
        serverInfo: serverInfo,
        suggestions: {
          middlewareIP: localIPs.length > 0 ? localIPs[0].address : null,
          callbackUrl: serverInfo.suggestedCallbackUrl,
          note: 'Use one of the local IP addresses for middleware if running on same machine'
        }
      }
    });
  } catch (error) {
    console.error('[Device Config] Error getting network info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get network info',
      error: error.message
    });
  }
};

// GET /api/device-config
// Get all device configurations
const getAllDeviceConfigs = async (req, res) => {
  try {
    const configs = await db.DeviceConfig.findAll({
      order: [
        ['isPrimary', 'DESC'],
        ['isActive', 'DESC'],
        ['createdAt', 'DESC']
      ]
    });

    res.json({
      success: true,
      data: configs,
      count: configs.length
    });
  } catch (error) {
    console.error('[Device Config] Error getting configs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get device configs',
      error: error.message
    });
  }
};

// GET /api/device-config/primary
// Get primary device configuration
const getPrimaryDeviceConfig = async (req, res) => {
  try {
    const config = await db.DeviceConfig.findOne({
      where: { 
        isPrimary: true,
        isActive: true
      }
    });

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'No primary device config found. Please set one device as primary.'
      });
    }

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('[Device Config] Error getting primary config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get primary device config',
      error: error.message
    });
  }
};

// GET /api/device-config/:id
// Get specific device configuration
const getDeviceConfigById = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await db.DeviceConfig.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Device config not found'
      });
    }

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('[Device Config] Error getting config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get device config',
      error: error.message
    });
  }
};

// POST /api/device-config
// Create new device configuration
const createDeviceConfig = async (req, res) => {
  try {
    const {
      name,
      deviceKey,
      secret,
      middlewareIP,
      middlewarePort = 8190,
      deviceIP,
      devicePort = 10010,
      callbackUrl,
      isActive = true,
      isPrimary = false,
      location,
      notes
    } = req.body;

    // Validate required fields
    if (!name || !deviceKey || !secret || !middlewareIP) {
      return res.status(400).json({
        success: false,
        message: 'Name, device key, secret, and middleware IP are required'
      });
    }

    // Check if deviceKey already exists
    const existing = await db.DeviceConfig.findOne({
      where: { deviceKey: deviceKey.trim() }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Device with this device key already exists'
      });
    }

    // If setting as primary, unset other primary configs
    if (isPrimary) {
      await db.DeviceConfig.update(
        { isPrimary: false },
        { where: { isPrimary: true } }
      );
    }

    // Auto-generate callback URL if not provided
    let finalCallbackUrl = callbackUrl;
    if (!finalCallbackUrl) {
      const serverInfo = getServerInfo(req);
      finalCallbackUrl = serverInfo.suggestedCallbackUrl;
    }

    // Create device config
    const config = await db.DeviceConfig.create({
      name: name.trim(),
      deviceKey: deviceKey.trim(),
      secret: secret.trim(),
      middlewareIP: middlewareIP.trim(),
      middlewarePort,
      deviceIP: deviceIP ? deviceIP.trim() : null,
      devicePort,
      callbackUrl: finalCallbackUrl,
      isActive,
      isPrimary,
      location: location ? location.trim() : null,
      notes: notes ? notes.trim() : null
    });

    console.log('[Device Config] Created new config:', {
      id: config.id,
      name: config.name,
      deviceKey: config.deviceKey,
      middlewareIP: config.middlewareIP
    });

    res.status(201).json({
      success: true,
      message: 'Device config created successfully',
      data: config
    });
  } catch (error) {
    console.error('[Device Config] Error creating config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create device config',
      error: error.message
    });
  }
};

// PUT /api/device-config/:id
// Update device configuration
const updateDeviceConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      deviceKey,
      secret,
      middlewareIP,
      middlewarePort,
      deviceIP,
      devicePort,
      callbackUrl,
      isActive,
      isPrimary,
      location,
      notes
    } = req.body;

    const config = await db.DeviceConfig.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Device config not found'
      });
    }

    // If changing deviceKey, check if new key already exists
    if (deviceKey && deviceKey.trim() !== config.deviceKey) {
      const existing = await db.DeviceConfig.findOne({
        where: { deviceKey: deviceKey.trim() }
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Device with this device key already exists'
        });
      }
    }

    // If setting as primary, unset other primary configs
    if (isPrimary && !config.isPrimary) {
      await db.DeviceConfig.update(
        { isPrimary: false },
        { where: { isPrimary: true } }
      );
    }

    // Update fields
    if (name) config.name = name.trim();
    if (deviceKey) config.deviceKey = deviceKey.trim();
    if (secret) config.secret = secret.trim();
    if (middlewareIP) config.middlewareIP = middlewareIP.trim();
    if (middlewarePort !== undefined) config.middlewarePort = middlewarePort;
    if (deviceIP !== undefined) config.deviceIP = deviceIP ? deviceIP.trim() : null;
    if (devicePort !== undefined) config.devicePort = devicePort;
    if (callbackUrl !== undefined) config.callbackUrl = callbackUrl;
    if (isActive !== undefined) config.isActive = isActive;
    if (isPrimary !== undefined) config.isPrimary = isPrimary;
    if (location !== undefined) config.location = location ? location.trim() : null;
    if (notes !== undefined) config.notes = notes ? notes.trim() : null;

    await config.save();

    console.log('[Device Config] Updated config:', {
      id: config.id,
      name: config.name,
      deviceKey: config.deviceKey
    });

    res.json({
      success: true,
      message: 'Device config updated successfully',
      data: config
    });
  } catch (error) {
    console.error('[Device Config] Error updating config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update device config',
      error: error.message
    });
  }
};

// PUT /api/device-config/:id/set-primary
// Set device as primary
const setPrimaryDevice = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await db.DeviceConfig.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Device config not found'
      });
    }

    // Unset other primary configs
    await db.DeviceConfig.update(
      { isPrimary: false },
      { where: { isPrimary: true } }
    );

    // Set this as primary
    config.isPrimary = true;
    config.isActive = true; // Also activate it
    await config.save();

    console.log('[Device Config] Set as primary:', {
      id: config.id,
      name: config.name
    });

    res.json({
      success: true,
      message: 'Device set as primary successfully',
      data: config
    });
  } catch (error) {
    console.error('[Device Config] Error setting primary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to set device as primary',
      error: error.message
    });
  }
};

// PUT /api/device-config/:id/sync
// Update last sync time
const updateLastSync = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await db.DeviceConfig.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Device config not found'
      });
    }

    config.lastSync = new Date();
    await config.save();

    res.json({
      success: true,
      message: 'Last sync time updated',
      data: config
    });
  } catch (error) {
    console.error('[Device Config] Error updating sync time:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update sync time',
      error: error.message
    });
  }
};

// DELETE /api/device-config/:id
// Delete device configuration
const deleteDeviceConfig = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await db.DeviceConfig.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Device config not found'
      });
    }

    const deviceName = config.name;
    await config.destroy();

    console.log('[Device Config] Deleted config:', {
      id,
      name: deviceName
    });

    res.json({
      success: true,
      message: 'Device config deleted successfully'
    });
  } catch (error) {
    console.error('[Device Config] Error deleting config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete device config',
      error: error.message
    });
  }
};

module.exports = {
  getNetworkInfo,
  getAllDeviceConfigs,
  getPrimaryDeviceConfig,
  getDeviceConfigById,
  createDeviceConfig,
  updateDeviceConfig,
  setPrimaryDevice,
  updateLastSync,
  deleteDeviceConfig
};


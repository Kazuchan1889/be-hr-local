const db = require('../models');

/**
 * Get primary device configuration
 * Returns the device config marked as primary and active
 */
async function getPrimaryDeviceConfig() {
  try {
    const config = await db.DeviceConfig.findOne({
      where: {
        isPrimary: true,
        isActive: true
      }
    });

    if (!config) {
      console.warn('[Device Config Helper] No primary device config found');
      return null;
    }

    return config;
  } catch (error) {
    console.error('[Device Config Helper] Error getting primary config:', error);
    return null;
  }
}

/**
 * Get device config by device key
 */
async function getDeviceConfigByKey(deviceKey) {
  try {
    const config = await db.DeviceConfig.findOne({
      where: {
        deviceKey: deviceKey.trim(),
        isActive: true
      }
    });

    return config;
  } catch (error) {
    console.error('[Device Config Helper] Error getting config by key:', error);
    return null;
  }
}

/**
 * Get all active device configs
 */
async function getAllActiveConfigs() {
  try {
    const configs = await db.DeviceConfig.findAll({
      where: {
        isActive: true
      },
      order: [
        ['isPrimary', 'DESC'],
        ['name', 'ASC']
      ]
    });

    return configs;
  } catch (error) {
    console.error('[Device Config Helper] Error getting active configs:', error);
    return [];
  }
}

/**
 * Update last sync time for a device config
 */
async function updateLastSync(deviceKey) {
  try {
    const config = await db.DeviceConfig.findOne({
      where: { deviceKey: deviceKey.trim() }
    });

    if (config) {
      config.lastSync = new Date();
      await config.save();
      return true;
    }

    return false;
  } catch (error) {
    console.error('[Device Config Helper] Error updating last sync:', error);
    return false;
  }
}

/**
 * Get device config for API call
 * Returns object with middlewareIP, deviceKey, secret
 * Priority: specified deviceKey > primary device > first active device
 */
async function getDeviceConfigForAPI(deviceKey = null) {
  try {
    let config;

    if (deviceKey) {
      // Use specified device
      config = await getDeviceConfigByKey(deviceKey);
    } else {
      // Use primary device
      config = await getPrimaryDeviceConfig();
    }

    if (!config) {
      // Fallback: get first active device
      const configs = await getAllActiveConfigs();
      config = configs[0] || null;
    }

    if (!config) {
      return null;
    }

    return {
      middlewareIP: config.middlewareIP,
      middlewarePort: config.middlewarePort || 8190,
      deviceKey: config.deviceKey,
      secret: config.secret,
      deviceIP: config.deviceIP,
      devicePort: config.devicePort || 10010,
      callbackUrl: config.callbackUrl,
      name: config.name,
      id: config.id
    };
  } catch (error) {
    console.error('[Device Config Helper] Error getting config for API:', error);
    return null;
  }
}

/**
 * Validate device config exists and is active
 */
async function validateDeviceConfig(deviceKey) {
  try {
    const config = await getDeviceConfigByKey(deviceKey);
    return config !== null;
  } catch (error) {
    console.error('[Device Config Helper] Error validating config:', error);
    return false;
  }
}

module.exports = {
  getPrimaryDeviceConfig,
  getDeviceConfigByKey,
  getAllActiveConfigs,
  updateLastSync,
  getDeviceConfigForAPI,
  validateDeviceConfig
};


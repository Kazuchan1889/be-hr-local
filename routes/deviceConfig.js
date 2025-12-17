const express = require('express');
const router = express.Router();
const deviceConfigController = require('../controllers/deviceConfigController');
const auth = require('../middleware/auth');

// All routes require authentication
// Admin-only routes will be specified

// Network info (no auth required - for setup)
router.get('/network-info', deviceConfigController.getNetworkInfo);

// Get all device configs (admin only)
router.get('/', auth('admin'), deviceConfigController.getAllDeviceConfigs);

// Get primary device config
router.get('/primary', auth(), deviceConfigController.getPrimaryDeviceConfig);

// Get specific device config
router.get('/:id', auth(), deviceConfigController.getDeviceConfigById);

// Create new device config (admin only)
router.post('/', auth('admin'), deviceConfigController.createDeviceConfig);

// Update device config (admin only)
router.put('/:id', auth('admin'), deviceConfigController.updateDeviceConfig);

// Set device as primary (admin only)
router.put('/:id/set-primary', auth('admin'), deviceConfigController.setPrimaryDevice);

// Update last sync time
router.put('/:id/sync', auth(), deviceConfigController.updateLastSync);

// Delete device config (admin only)
router.delete('/:id', auth('admin'), deviceConfigController.deleteDeviceConfig);

module.exports = router;


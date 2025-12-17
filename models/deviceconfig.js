module.exports = (sequelize, DataTypes) => {
  const DeviceConfig = sequelize.define('DeviceConfig', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Device name for identification'
    },
    deviceKey: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      comment: 'Unique device key from biometric device'
    },
    secret: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Device secret for authentication'
    },
    middlewareIP: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'IP address of middleware server (e.g., 192.168.1.100)'
    },
    middlewarePort: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 8190,
      comment: 'Middleware server port (default: 8190)'
    },
    deviceIP: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'IP address of the biometric device itself (optional)'
    },
    devicePort: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 10010,
      comment: 'Device port (default: 10010)'
    },
    callbackUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Callback URL for device to send scan data'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: 'Whether this device config is active'
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Primary device (used as default)'
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Device location (e.g., Main Office, Branch 1)'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Additional notes about this device'
    },
    lastSync: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Last successful sync with device'
    }
  }, {
    tableName: 'device_configs',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['deviceKey']
      },
      {
        fields: ['isActive']
      },
      {
        fields: ['isPrimary']
      }
    ]
  });

  return DeviceConfig;
};


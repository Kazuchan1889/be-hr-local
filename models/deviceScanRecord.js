module.exports = (sequelize, DataTypes) => {
  const DeviceScanRecord = sequelize.define('DeviceScanRecord', {
    id: { 
      type: DataTypes.BIGINT, 
      primaryKey: true, 
      autoIncrement: true 
    },
    deviceKey: { 
      type: DataTypes.STRING(32), 
      allowNull: false,
      field: 'device_key',
      comment: 'Device serial number'
    },
    recordId: { 
      type: DataTypes.STRING(64),
      field: 'record_id',
      comment: 'Record ID from device (if available)'
    },
    personSn: { 
      type: DataTypes.STRING(64),
      field: 'person_sn',
      comment: 'Person serial number / employee ID'
    },
    personName: { 
      type: DataTypes.STRING(255),
      field: 'person_name',
      comment: 'Person name'
    },
    personType: { 
      type: DataTypes.INTEGER,
      field: 'person_type',
      comment: '1=employee, 2=visitor, 3=blacklist'
    },
    faceFlag: { 
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'face_flag',
      comment: 'Face recognition flag'
    },
    palmFlag: { 
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'palm_flag',
      comment: 'Palm recognition flag'
    },
    cardFlag: { 
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'card_flag',
      comment: 'Card recognition flag'
    },
    fingerFlag: { 
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'finger_flag',
      comment: 'Fingerprint recognition flag'
    },
    resultFlag: { 
      type: DataTypes.INTEGER,
      field: 'result_flag',
      comment: '1=success, 2=fail, 3=insufficient permission'
    },
    strangerFlag: { 
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'stranger_flag',
      comment: '1=stranger, 0=known'
    },
    recordTime: { 
      type: DataTypes.BIGINT,
      field: 'record_time',
      comment: 'Unix timestamp in milliseconds'
    },
    recordTimeTs: { 
      type: DataTypes.DATE,
      field: 'record_time_ts',
      comment: 'Derived timestamp from recordTime'
    },
    checkImgUrl: { 
      type: DataTypes.TEXT,
      field: 'check_img_url',
      comment: 'URL to captured image (LAN)'
    },
    storedImgPath: { 
      type: DataTypes.TEXT,
      field: 'stored_img_path',
      comment: 'Path to stored image in server storage'
    },
    checkImgBase64: { 
      type: DataTypes.TEXT,
      field: 'check_img_base64',
      comment: 'Base64 encoded image (if provided)'
    },
    temperature: { 
      type: DataTypes.STRING(32),
      comment: 'Temperature reading (if available)'
    },
    maskFlag: { 
      type: DataTypes.INTEGER,
      field: 'mask_flag',
      comment: 'Mask detection flag'
    },
    openDoorFlag: { 
      type: DataTypes.INTEGER,
      field: 'open_door_flag',
      comment: 'Door open flag'
    },
    attach: { 
      type: DataTypes.TEXT,
      comment: 'Additional attachment data'
    },
    rawPayload: { 
      type: DataTypes.JSONB,
      field: 'raw_payload',
      comment: 'Raw payload from device for audit'
    }
  }, { 
    tableName: 'device_scan_records',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ['device_key', 'record_id'],
        where: {
          record_id: { [sequelize.Sequelize.Op.ne]: null }
        },
        name: 'ux_device_scan_record_device_recordid'
      },
      {
        fields: ['device_key', 'person_sn', 'record_time'],
        name: 'idx_device_scan_record_lookup'
      },
      {
        fields: ['record_time_ts'],
        name: 'idx_device_scan_record_time'
      },
      {
        fields: ['person_sn'],
        name: 'idx_device_scan_record_person'
      }
    ]
  });

  return DeviceScanRecord;
};


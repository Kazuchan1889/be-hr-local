const axios = require('axios');
const querystring = require('querystring');
const db = require('../models');
const { getCurrentLocalIP } = require('../helpers/networkHelper');

// Helper function to build middleware base URL
// ✅ AUTO-DETECT: Jika middlewareIP tidak diberikan, gunakan IP lokal laptop/server
// ✅ PORT: Default port 8190 untuk semua IP (kecuali sudah ada di URL atau khusus 192.168.1.44)
function buildMiddlewareBaseUrl(middlewareIP) {
  let ipToUse = middlewareIP;
  
  // ✅ AUTO-DETECT IP LOKAL: Jika middlewareIP tidak diberikan atau kosong, gunakan IP lokal laptop
  if (!middlewareIP || middlewareIP.trim() === '' || middlewareIP === 'auto') {
    ipToUse = getCurrentLocalIP();
    console.log(`[Middleware API] 🔍 Auto-detected local IP: ${ipToUse}`);
  }
  
  if (!ipToUse || ipToUse.trim() === '') {
    return null;
  }
  
  const trimmedIP = ipToUse.trim();
  
  // Check if it's already a full URL (starts with http:// or https://)
  if (trimmedIP.startsWith('http://') || trimmedIP.startsWith('https://')) {
    // Remove trailing slash if present
    // Check if URL already has port, if not add port 8190
    const url = trimmedIP.replace(/\/$/, '');
    if (url.match(/:\d+$/)) {
      // URL already has port
      return url;
    } else {
      // URL doesn't have port, add port 8190
      // Special case: if it's http://192.168.1.44, use port 80, otherwise 8190
      const defaultPort = trimmedIP.includes('192.168.1.44') ? 80 : 8190;
      return `${url}:${defaultPort}`;
    }
  }
  
  // Check if IP already contains port
  if (trimmedIP.includes(':')) {
    // IP already has port (e.g., "192.168.1.44:8190")
    return `http://${trimmedIP}`;
  }
  
  // No port specified - use default port
  // Special case: if IP is 192.168.1.44, use port 80, otherwise use 8190
  const defaultPort = trimmedIP === '192.168.1.44' ? 80 : 8190;
  return `http://${trimmedIP}:${defaultPort}`;
}

// Helper function to make middleware API call
// According to documentation: http://{middleware server IP}:8190/api/{module}/{action}
// Content-Type: application/x-www-form-urlencoded
// ✅ middlewareIP parameter is OPTIONAL - akan auto-detect IP lokal laptop/server jika tidak diberikan
// ✅ PORT: Default port 8190 untuk semua IP (kecuali khusus 192.168.1.44 yang menggunakan port 80)
async function callMiddlewareAPI(middlewareIP, deviceKey, secret, module, action, data = {}) {
  // ✅ AUTO-DETECT IP LOKAL: buildMiddlewareBaseUrl akan auto-detect jika middlewareIP tidak diberikan
  // buildMiddlewareBaseUrl akan menggunakan IP lokal laptop/server yang sedang menjalankan backend
  const baseUrl = buildMiddlewareBaseUrl(middlewareIP);
  if (!baseUrl) {
    throw new Error('Middleware IP tidak valid atau tidak dapat mendeteksi IP lokal');
  }
  
  const url = `${baseUrl}/api/${module}/${action}`;
  
  // Add deviceKey and secret to all requests (required by middleware)
  const formData = {
    deviceKey: deviceKey.trim(),
    secret: secret.trim(),
    ...data
  };
  
  // Remove empty string values, null, and undefined to avoid errors
  // But keep 0, false, and other falsy values that are valid
  // IMPORTANT: Don't remove personList even if it's empty string, as it's required by middleware
  Object.keys(formData).forEach(key => {
    if (key === 'personList') {
      // personList is required, don't remove it even if empty
      if (formData[key] === null || formData[key] === undefined) {
        console.warn(`[Middleware API] personList is null/undefined, keeping as empty array`);
        formData[key] = '[]';
      }
      // Keep personList even if it's empty string (shouldn't happen, but just in case)
    } else if (formData[key] === '' || formData[key] === null || formData[key] === undefined) {
      delete formData[key];
    }
  });
  
  // Convert to form-urlencoded format
  const formBody = querystring.stringify(formData);
  
  // Enhanced logging for person/merge to debug personSn issue
  const logParams = Object.keys(formData).reduce((acc, key) => {
    if (key === 'secret') {
      acc[key] = '***';
    } else if (key === 'personList') {
      // For personList, try to parse and show personSn
      try {
        const parsed = JSON.parse(formData[key]);
        if (Array.isArray(parsed) && parsed[0] && parsed[0].personSn) {
          acc[key] = `[JSON Array with personSn: "${parsed[0].personSn}", name: "${parsed[0].name || 'N/A'}", length: ${formData[key].length}]`;
        } else {
          acc[key] = `[JSON Array, length: ${formData[key].length}, preview: ${formData[key].substring(0, 100)}...]`;
        }
      } catch (e) {
        acc[key] = typeof formData[key] === 'string' && formData[key].length > 100 
          ? formData[key].substring(0, 100) + '...' 
          : formData[key];
      }
    } else {
      acc[key] = typeof formData[key] === 'string' && formData[key].length > 100 
        ? formData[key].substring(0, 50) + '...' 
        : formData[key];
    }
    return acc;
  }, {});
  
  console.log(`[Middleware API] ${module}/${action}`, { 
    url,
    params: logParams
  });
  
  try {
    const response = await axios.post(url, formBody, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      timeout: 30000 // 30 seconds timeout for middleware
    });
    
    console.log(`[Middleware API] Response:`, {
      code: response.data?.code,
      success: response.data?.success,
      msg: response.data?.msg
    });
    
    return response.data;
  } catch (error) {
    if (error.response) {
      // Middleware returned an error response
      const errorData = error.response.data || {};
      const errorMsg = errorData.msg || error.response.statusText || 'Middleware API error';
      console.error('[Middleware API] Error response:', {
        status: error.response.status,
        code: errorData.code,
        msg: errorData.msg,
        data: errorData
      });
      throw new Error(errorMsg);
    } else if (error.request) {
      // Request was made but no response received
      console.error('[Middleware API] No response:', error.message);
      const baseUrl = buildMiddlewareBaseUrl(actualMiddlewareIP) || actualMiddlewareIP;
      throw new Error('Tidak dapat terhubung ke middleware server. Pastikan middleware server berjalan di ' + baseUrl);
    } else {
      // Error setting up request
      console.error('[Middleware API] Request error:', error.message);
      throw new Error(error.message || 'Error menghubungi middleware server');
    }
  }
}

// Get device information
// ✅ middlewareIP is now OPTIONAL - will auto-detect local IP if not provided
const getDeviceInfo = async (req, res) => {
  try {
    let { middlewareIP, deviceKey, secret } = req.body;
    
    // ✅ AUTO-DETECT: If middlewareIP not provided, use 'auto' to trigger auto-detection
    if (!middlewareIP || middlewareIP.trim() === '') {
      middlewareIP = 'auto'; // Will be auto-detected in callMiddlewareAPI
      console.log('[Device Info] 🔍 Middleware IP not provided, will auto-detect');
    }
    
    // Validate required fields (only deviceKey and secret now)
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim whitespace
    const trimmedIP = middlewareIP === 'auto' ? 'auto' : middlewareIP.trim();
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    const actualIP = trimmedIP === 'auto' ? getCurrentLocalIP() : trimmedIP;
    
    console.log('[Device Info] Request:', { 
      middlewareIP: trimmedIP === 'auto' ? `auto-detected: ${actualIP}` : trimmedIP,
      deviceKey: trimmedKey, 
      secret: '***' 
    });
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'device', 'get', {});
    
    if (result.code === '000' && result.success) {
      res.json(result.data || {});
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal mengambil informasi device', 
        code: result.code,
        fullResponse: result
      });
    }
  } catch (error) {
    console.error('[Device Info] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal mengambil informasi device' });
  }
};

// Get persons list - get all data
const getPersons = async (req, res) => {
  try {
    console.log('[Get Persons] Request body:', { 
      middlewareIP: req.body.middlewareIP ? 'provided' : 'missing',
      deviceKey: req.body.deviceKey ? 'provided' : 'missing',
      secret: req.body.secret ? 'provided' : 'missing'
    });

    const { middlewareIP, deviceKey, secret } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      console.error('[Get Persons] Missing required fields:', missing);
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // Prepare parameters for middleware API
    // Get all data by using large length value (1000 should be enough for most cases)
    const params = {
      index: '0',
      length: '1000' // Get up to 1000 records
    };
    
    console.log('[Get Persons] Calling middleware with params:', { 
      index: params.index,
      length: params.length,
      deviceKey: trimmedKey, 
      secret: '***',
      middlewareIP: trimmedIP
    });
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'person', 'findList', params);
    
    console.log('[Get Persons] Middleware response:', {
      code: result?.code,
      success: result?.success,
      msg: result?.msg,
      dataType: Array.isArray(result?.data) ? 'array' : typeof result?.data,
      dataLength: Array.isArray(result?.data) ? result.data.length : 'N/A'
    });
    
    if (result && result.code === '000' && result.success) {
      // Ensure we return an array
      const personsData = Array.isArray(result.data) ? result.data : (result.data ? [result.data] : []);
      res.json(personsData);
    } else {
      // Return error with more details
      const errorMsg = result?.msg || 'Gagal mengambil data person';
      const errorCode = result?.code || 'UNKNOWN';
      console.error('[Get Persons] Middleware error:', { code: errorCode, msg: errorMsg, fullResult: result });
      res.status(400).json({ 
        message: errorMsg, 
        code: errorCode,
        fullResponse: result
      });
    }
  } catch (error) {
    console.error('[Get Persons] Exception:', {
      message: error.message,
      stack: error.stack,
      response: error.response?.data
    });
    res.status(500).json({ 
      message: error.message || 'Gagal mengambil data person',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Get attendance records
const getAttendanceRecords = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret, startTime, endTime, personType, findType, personSn, recordId } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // Prepare parameters for middleware API
    const params = {};
    
    // personType: -1 = all types, 0 = normal person, etc.
    params.personType = (personType !== undefined && personType !== null) 
      ? personType.toString() 
      : '-1'; // Default: all types
    
    // findType: 1 = by personType, etc.
    params.findType = (findType !== undefined && findType !== null) 
      ? findType.toString() 
      : '1'; // Default findType
    
    // Time range - default to today if not provided
    const now = new Date();
    const defaultStartTime = startTime || new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const defaultEndTime = endTime || now.getTime();
    
    params.startTime = defaultStartTime.toString();
    params.endTime = defaultEndTime.toString();
    
    // Optional parameters
    if (personSn && personSn.trim() !== '') {
      params.personSn = personSn.trim();
    }
    if (recordId && recordId.toString().trim() !== '') {
      params.recordId = recordId.toString();
    }
    
    console.log('[Get Attendance] Params:', { 
      ...params, 
      deviceKey: trimmedKey, 
      secret: '***',
      startTimeFormatted: new Date(parseInt(params.startTime)).toISOString(),
      endTimeFormatted: new Date(parseInt(params.endTime)).toISOString()
    });
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'attendance', 'findList', params);
    
    if (result.code === '000' && result.success) {
      res.json(result.data || []);
    } else {
      res.status(400).json({ message: result.msg || 'Gagal mengambil data attendance', code: result.code });
    }
  } catch (error) {
    console.error('[Get Attendance] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal mengambil data attendance' });
  }
};

// Get access control groups
const getAccessGroups = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret, acGroupNumber } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // Prepare parameters
    // According to documentation, acGroupNumber is an array
    // For form-urlencoded, send as JSON string if array provided
    const params = {};
    
    if (acGroupNumber && Array.isArray(acGroupNumber) && acGroupNumber.length > 0) {
      // Send array as JSON string
      params.acGroupNumber = JSON.stringify(acGroupNumber);
    }
    // If empty or not provided, middleware will return all groups
    
    console.log('[Get Access Groups] Params:', { ...params, deviceKey: trimmedKey, secret: '***' });
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'ac_group', 'findList', params);
    
    if (result.code === '000' && result.success) {
      res.json(result.data || []);
    } else {
      res.status(400).json({ message: result.msg || 'Gagal mengambil data access group', code: result.code });
    }
  } catch (error) {
    console.error('[Get Access Groups] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal mengambil data access group' });
  }
};

// Sync users to device
const syncUsersToDevice = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // Get all users from database
    const users = await db.User.findAll({
      attributes: ['id', 'name', 'employeeId', 'username']
    });
    
    if (users.length === 0) {
      return res.status(400).json({ message: 'Tidak ada user untuk disinkronkan' });
    }
    
    // Prepare person data for device
    // Using employeeId as personSn (person serial number)
    const personList = users.map(user => ({
      personSn: user.employeeId || `USER${user.id}`,
      name: user.name,
      personType: 0 // 0 = normal person
    }));
    
    // According to middleware documentation, personList is List<Object>
    // Send as JSON string for form-urlencoded
    const formData = {
      personList: JSON.stringify(personList)
    };
    
    console.log('[Sync Users] Syncing', users.length, 'users to device');
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'person', 'merge', formData);
    
    if (result.code === '000' && result.success) {
      res.json({ 
        message: `Berhasil menyinkronkan ${users.length} user ke device`,
        synced: users.length,
        data: result.data || []
      });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal menyinkronkan user', code: result.code });
    }
  } catch (error) {
    console.error('[Sync Users] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal menyinkronkan user ke device' });
  }
};

// Add or update person on device (using merge)
// According to documentation: /api/person/merge
// If personSn doesn't exist → ADD, if exists → UPDATE
const mergePerson = async (req, res) => {
  try {
    const { 
      middlewareIP, 
      deviceKey, 
      secret, 
      personSn, 
      name, 
      gender, 
      deptName, 
      phone, 
      idNumber, 
      roleType, 
      password,
      faceBase64,
      faceUrl
    } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personSn || personSn.trim() === '') missing.push('Person SN');
    if (!name || name.trim() === '') missing.push('Name');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // ✅ CORRECT FORMAT: Middleware expects FLAT parameters with "sn" (not "personSn" or nested "personList")
    // Based on testing, working format is:
    // deviceKey=xxx&secret=xxx&sn=xxx&name=xxx&gender=1&phone=xxx&deptName=xxx...
    
    // Ensure personSn is not empty after trim
    const trimmedPersonSn = personSn.trim();
    if (!trimmedPersonSn || trimmedPersonSn === '') {
      return res.status(400).json({ 
        message: 'Person SN tidak boleh kosong',
        missing: ['Person SN']
      });
    }
    
    // Build flat form data - middleware expects "sn" not "personSn"!
    const formData = {
      deviceKey: trimmedKey,
      secret: trimmedSecret,
      sn: trimmedPersonSn, // ⚠️ Use "sn" not "personSn"!
      name: name.trim()
    };
    
    // Optional fields - only add if provided
    if (gender !== undefined && gender !== null && gender !== '') {
      // Convert gender: "M" -> 1, "F" -> 2, or keep as number if already 1/2
      if (gender === 'M' || gender === '1') {
        formData.gender = 1;
      } else if (gender === 'F' || gender === '2') {
        formData.gender = 2;
      } else {
        formData.gender = parseInt(gender) || 1;
      }
    }
    
    if (deptName && deptName.trim() !== '') {
      formData.deptName = deptName.trim();
    }
    
    if (phone && phone.trim() !== '') {
      formData.phone = phone.trim();
    }
    
    if (idNumber && idNumber.trim() !== '') {
      formData.idNumber = idNumber.trim();
    }
    
    if (roleType !== undefined && roleType !== null && roleType !== '') {
      formData.roleType = parseInt(roleType) || 1; // 1 = user, 2 = admin
    }
    
    if (password && password.trim() !== '') {
      formData.password = password.trim();
    }
    
    // Handle faceBase64 - check size to avoid 413 error
    if (faceBase64 && faceBase64.trim() !== '') {
      // Remove data:image/...;base64, prefix if present
      let base64Data = faceBase64.includes(',') ? faceBase64.split(',')[1] : faceBase64;
      base64Data = base64Data.trim();
      
      // Check base64 size (approximate: base64 is ~33% larger than binary)
      // If larger than 2MB (base64), warn but still try to send
      const base64Size = base64Data.length;
      const estimatedBinarySize = (base64Size * 3) / 4;
      
      if (estimatedBinarySize > 2 * 1024 * 1024) {
        console.warn('[Merge Person] Face image is large:', {
          base64Size: `${(base64Size / 1024).toFixed(2)} KB`,
          estimatedBinarySize: `${(estimatedBinarySize / 1024 / 1024).toFixed(2)} MB`
        });
        // Still include it, but log warning
      }
      
      formData.faceBase64 = base64Data;
    }
    
    if (faceUrl && faceUrl.trim() !== '') {
      formData.faceUrl = faceUrl.trim();
    }
    
    // Log detailed information for debugging
    console.log('[Merge Person] Preparing to send (FLAT PARAMS with "sn"):', { 
      sn: trimmedPersonSn, 
      name: name.trim(),
      snLength: trimmedPersonSn.length,
      deviceKey: trimmedKey,
      secret: '***',
      hasGender: !!formData.gender,
      hasDept: !!formData.deptName,
      hasPhone: !!formData.phone,
      hasFace: !!(formData.faceBase64 || formData.faceUrl),
      faceBase64Size: formData.faceBase64 ? `${(formData.faceBase64.length / 1024).toFixed(2)} KB` : 'N/A'
    });
    
    // Call middleware - FLAT PARAMETERS with "sn"
    const baseUrl = buildMiddlewareBaseUrl(trimmedIP);
    if (!baseUrl) {
      return res.status(400).json({ message: 'Middleware IP tidak valid' });
    }
    const url = `${baseUrl}/api/person/merge`;
    
    // Convert to x-www-form-urlencoded
    const formBody = querystring.stringify(formData);
    
    // Log the exact payload that will be sent
    console.log('[Merge Person] Final payload to middleware (FORM-URLENCODED):', {
      url: url,
      deviceKey: trimmedKey,
      secret: '***',
      sn: trimmedPersonSn,
      snLength: trimmedPersonSn.length,
      name: formData.name,
      formBodyPreview: formBody.substring(0, 300) + '...'
    });
    
    try {
      const response = await axios.post(url, formBody, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 30000
      });
      
      console.log('[Merge Person] Middleware response:', {
        code: response.data?.code,
        success: response.data?.success,
        msg: response.data?.msg,
        data: response.data?.data
      });
      
      const result = response.data;
      
      if (result.code === '000' && result.success) {
        res.json({ 
          message: 'Person berhasil ditambahkan/diperbarui', 
          data: result.data || [],
          code: result.code
        });
      } else {
        res.status(400).json({ 
          message: result.msg || 'Gagal menambahkan/memperbarui person', 
          code: result.code 
        });
      }
    } catch (error) {
      if (error.response) {
        const errorData = error.response.data || {};
        const errorMsg = errorData.msg || error.response.statusText || 'Middleware API error';
        console.error('[Merge Person] Middleware API error response:', {
          status: error.response.status,
          code: errorData.code,
          msg: errorData.msg,
          data: errorData,
          requestPayload: {
            deviceKey: jsonBody.deviceKey,
            personListLength: jsonBody.personList.length,
            firstPersonSn: jsonBody.personList[0]?.personSn
          }
        });
        res.status(400).json({ 
          message: errorMsg,
          code: errorData.code 
        });
      } else if (error.request) {
        console.error('[Merge Person] No response from middleware:', error.message);
        const baseUrl = buildMiddlewareBaseUrl(trimmedIP) || trimmedIP;
        res.status(500).json({ 
          message: 'Tidak dapat terhubung ke middleware server. Pastikan middleware server berjalan di ' + baseUrl 
        });
      } else {
        console.error('[Merge Person] Request setup error:', error.message);
        res.status(500).json({ 
          message: error.message || 'Error menghubungi middleware server' 
        });
      }
    }
  } catch (error) {
    console.error('[Merge Person] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal menambahkan/memperbarui person' });
  }
};

// Delete person from device
const deletePerson = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret, personSn } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personSn || personSn.trim() === '') missing.push('Person SN');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    console.log('[Delete Person] personSn:', personSn.trim());
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'person', 'delete', {
      personSn: personSn.trim()
    });
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Person berhasil dihapus', data: result.data || {} });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal menghapus person', code: result.code });
    }
  } catch (error) {
    console.error('[Delete Person] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal menghapus person' });
  }
};

// Get face data
const getFaceData = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret, personSn } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personSn || personSn.trim() === '') missing.push('Person SN');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    console.log('[Get Face Data] personSn:', personSn.trim());
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'face', 'find', {
      personSn: personSn.trim()
    });
    
    if (result.code === '000' && result.success) {
      res.json(result.data || []);
    } else {
      res.status(400).json({ message: result.msg || 'Gagal mengambil data face', code: result.code });
    }
  } catch (error) {
    console.error('[Get Face Data] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal mengambil data face' });
  }
};

// Delete face data
const deleteFace = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret, personSn, faceId } = req.body;
    
    // Validate required fields
    // ✅ middlewareIP sekarang OPTIONAL - akan auto-detect IP lokal laptop jika tidak diberikan
    const missing = [];
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personSn || personSn.trim() === '') missing.push('Person SN');
    if (!faceId || faceId.trim() === '') missing.push('Face ID');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    console.log('[Delete Face] personSn:', personSn.trim(), 'faceId:', faceId.trim());
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'face', 'delete', {
      personSn: personSn.trim(),
      faceId: faceId.trim()
    });
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Face data berhasil dihapus', data: result.data || {} });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal menghapus face data', code: result.code });
    }
  } catch (error) {
    console.error('[Delete Face] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal menghapus face data' });
  }
};

// Add Person (using merge)
const addPerson = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret, personId, personName, phone, gender, personType = 0 } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personId || personId.trim() === '') missing.push('Person ID');
    if (!personName || personName.trim() === '') missing.push('Person Name');
    
    if (missing.length > 0) {
      return res.status(400).json({ message: `${missing.join(', ')} wajib diisi` });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    const personList = [{
      personSn: personId.trim(),
      name: personName.trim(),
      personType: personType.toString(),
      ...(phone && phone.trim() && { phone: phone.trim() }),
      ...(gender && gender.trim() && { gender: gender.trim() })
    }];
    
    // For form-urlencoded with array, send as JSON string
    const formData = {
      personList: JSON.stringify(personList)
    };
    
    console.log('[Add Person] Data:', { personSn: personId.trim(), name: personName.trim() });
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'person', 'merge', formData);
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Person berhasil ditambahkan', data: result.data || [] });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal menambahkan person', code: result.code });
    }
  } catch (error) {
    console.error('[Add Person] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal menambahkan person' });
  }
};

// Update Person (using merge - according to documentation, update uses person/merge)
// Documentation: Update Person uses same endpoint as Add Person (person/merge)
const updatePerson = async (req, res) => {
  try {
    console.log('[Update Person] Request body:', {
      middlewareIP: req.body.middlewareIP ? 'provided' : 'missing',
      deviceKey: req.body.deviceKey ? 'provided' : 'missing',
      secret: req.body.secret ? 'provided' : 'missing',
      personId: req.body.personId,
      personName: req.body.personName,
      phone: req.body.phone,
      gender: req.body.gender
    });

    const { middlewareIP, deviceKey, secret, personId, personName, phone, gender, personType = 0 } = req.body;
    
    // Validate required fields according to documentation
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personId || personId.trim() === '') missing.push('Person ID');
    if (!personName || personName.trim() === '') missing.push('Person Name');
    
    if (missing.length > 0) {
      console.error('[Update Person] Missing required fields:', missing);
      return res.status(400).json({ message: `${missing.join(', ')} wajib diisi` });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // According to documentation, person/merge requires personList as JSON string
    // personSn = personId (staff number)
    // name = personName
    // phone and gender are optional
    const personList = [{
      personSn: personId.trim(), // Staff number (personId)
      name: personName.trim(),   // Person name
      personType: personType.toString(), // Person type (0 = normal person)
      ...(phone && phone.trim() && { phone: phone.trim() }), // Optional
      ...(gender && gender.trim() && { gender: gender.trim() }) // Optional
    }];
    
    // For form-urlencoded with array, send as JSON string
    const formData = {
      personList: JSON.stringify(personList)
    };
    
    console.log('[Update Person] Calling middleware with:', {
      personSn: personId.trim(),
      name: personName.trim(),
      phone: phone ? phone.trim() : 'not provided',
      gender: gender ? gender.trim() : 'not provided',
      personType: personType.toString(),
      deviceKey: trimmedKey,
      secret: '***'
    });
    
    // According to documentation, update uses person/merge endpoint
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'person', 'merge', formData);
    
    console.log('[Update Person] Middleware response:', {
      code: result?.code,
      success: result?.success,
      msg: result?.msg
    });
    
    if (result && result.code === '000' && result.success) {
      res.json({ message: 'Person berhasil diperbarui', data: result.data || [] });
    } else {
      const errorMsg = result?.msg || 'Gagal memperbarui person';
      const errorCode = result?.code || 'UNKNOWN';
      console.error('[Update Person] Middleware error:', { code: errorCode, msg: errorMsg });
      res.status(400).json({ message: errorMsg, code: errorCode });
    }
  } catch (error) {
    console.error('[Update Person] Exception:', {
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ message: error.message || 'Gagal memperbarui person' });
  }
};

// Register Face
const registerFace = async (req, res) => {
  try {
    // Accept both personId (old) and personSn (new) for backward compatibility
    const { middlewareIP, deviceKey, secret, personId, personSn, image } = req.body;
    
    // Use personSn if provided, otherwise fall back to personId
    const actualPersonSn = personSn || personId;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!actualPersonSn || actualPersonSn.trim() === '') missing.push('Person SN');
    if (!image) missing.push('Image (base64)');
    
    if (missing.length > 0) {
      console.error('[Register Face] Missing fields:', missing);
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    const trimmedPersonSn = actualPersonSn.trim();
    
    console.log('[Register Face] Request:', {
      personSn: trimmedPersonSn,
      hasImage: !!image,
      imageSize: image ? `${(image.length / 1024).toFixed(2)} KB` : 'N/A'
    });
    
    // Prepare face merge list
    // According to documentation, face/merge requires faceMergeList as JSON string
    // faceId should be unique identifier, faceNum is face number (1, 2, etc.)
    const faceList = [{
      personSn: trimmedPersonSn, // ✅ Use trimmed personSn
      faceId: `FACE_${Date.now()}`, // Generate unique face ID
      faceNum: 1, // Face number (1, 2, etc.)
      feature: image // Base64 image or feature data
    }];
    
    // For form-urlencoded with array, send as JSON string
    const formData = {
      faceMergeList: JSON.stringify(faceList)
    };
    
    console.log('[Register Face] personSn:', personId.trim(), 'imageLength:', image.length);
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'face', 'merge', formData);
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Face berhasil didaftarkan', data: result.data || [] });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal mendaftarkan face', code: result.code });
    }
  } catch (error) {
    console.error('[Register Face] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal mendaftarkan face' });
  }
};

// Register Palm (Old endpoint - /device/palm/register)
const registerPalm = async (req, res) => {
  try {
    // Accept both personId (old) and personSn (new) for backward compatibility
    const { middlewareIP, deviceKey, secret, personId, personSn, palmImage, feature, palmId, palmNum = 1 } = req.body;
    
    // Use personSn if provided, otherwise fall back to personId
    const actualPersonSn = personSn || personId;
    
    // Accept both palmImage (old) and feature (new)
    const actualFeature = feature || palmImage;
    
    console.log('[Register Palm] Request received:', {
      hasPersonId: !!personId,
      hasPersonSn: !!personSn,
      actualPersonSn: actualPersonSn,
      hasPalmImage: !!palmImage,
      hasFeature: !!feature,
      palmNum: palmNum,
      middlewareIP: middlewareIP,
      deviceKey: deviceKey ? 'provided' : 'missing'
    });
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!actualPersonSn || actualPersonSn.trim() === '') {
      console.error('[Register Palm] Person SN is missing!', { personId, personSn, actualPersonSn });
      missing.push('Person SN');
    }
    if (!actualFeature) {
      console.error('[Register Palm] Feature/Image is missing!', { palmImage, feature, actualFeature });
      missing.push('Palm Feature/Image');
    }
    
    if (missing.length > 0) {
      console.error('[Register Palm] Validation failed:', missing);
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    const trimmedPersonSn = actualPersonSn.trim();
    
    // Prepare palm merge list
    // According to documentation, palm/merge requires palmMergeList as JSON string
    // palmNum: 1 = left hand, 2 = right hand (or 21, 22 for specific fingers)
    const palmList = [{
      personSn: trimmedPersonSn, // ✅ Use trimmed personSn
      palmId: palmId && palmId.trim() ? palmId.trim() : `PALM_${Date.now()}`,
      palmNum: parseInt(palmNum) || 1, // 1 = left hand, 2 = right hand
      feature: actualFeature // Base64 image or feature data
    }];
    
    // For form-urlencoded with array, send as JSON string
    const formData = {
      palmMergeList: JSON.stringify(palmList)
    };
    
    console.log('[Register Palm] Calling middleware:', {
      personSn: trimmedPersonSn,
      palmNum: palmNum,
      featureLength: actualFeature ? actualFeature.length : 0,
      palmId: palmList[0].palmId
    });
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'palm', 'merge', formData);
    
    console.log('[Register Palm] Middleware response:', {
      code: result.code,
      success: result.success,
      msg: result.msg
    });
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Palm berhasil didaftarkan', data: result.data || [] });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal mendaftarkan palm', code: result.code });
    }
  } catch (error) {
    console.error('[Register Palm] Error:', error);
    if (error.response) {
      console.error('[Register Palm] Middleware error response:', error.response.data);
      res.status(400).json({ 
        message: error.response.data?.msg || 'Middleware API error',
        code: error.response.data?.code 
      });
    } else {
      res.status(500).json({ message: error.message || 'Gagal mendaftarkan palm' });
    }
  }
};

// Sync Device Time
const syncDeviceTime = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      return res.status(400).json({ message: `${missing.join(', ')} wajib diisi` });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // Current server time in milliseconds (Unix timestamp)
    const serverTime = Date.now();
    
    console.log('[Sync Time] Server time:', new Date(serverTime).toISOString());
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'device', 'syncTime', {
      time: serverTime.toString()
    });
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Waktu device berhasil disinkronkan', data: result.data || {} });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal menyinkronkan waktu device', code: result.code });
    }
  } catch (error) {
    console.error('[Sync Time] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal menyinkronkan waktu device' });
  }
};

// Restart Device
const restartDevice = async (req, res) => {
  try {
    const { middlewareIP, deviceKey, secret } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    
    if (missing.length > 0) {
      return res.status(400).json({ message: `${missing.join(', ')} wajib diisi` });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    console.log('[Restart Device] Requesting device restart');
    
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'device', 'restart', {});
    
    if (result.code === '000' && result.success) {
      res.json({ message: 'Device berhasil direstart', data: result.data || {} });
    } else {
      res.status(400).json({ message: result.msg || 'Gagal me-restart device', code: result.code });
    }
  } catch (error) {
    console.error('[Restart Device] Error:', error);
    res.status(500).json({ message: error.message || 'Gagal me-restart device' });
  }
};

// Get Records (alias for attendance records)
const getRecords = async (req, res) => {
  // This is the same as getAttendanceRecords, but with different naming
  return getAttendanceRecords(req, res);
};

// Handle device scan callback (POST from device)
// Device will POST to this endpoint when there's a biometric scan
// Supports receiving data from device at IP 192.168.31.49:10010
const handleDeviceScan = async (req, res) => {
  try {
    // Get client IP address
    const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const clientIPClean = clientIP.replace('::ffff:', ''); // Remove IPv6 prefix if present
    
    // Accept both form-urlencoded and JSON
    const payload = req.body || {};
    
    // Log full payload for debugging (but truncate base64 if present)
    const logPayload = { ...payload };
    if (logPayload.checkImgBase64 && logPayload.checkImgBase64.length > 100) {
      logPayload.checkImgBase64 = logPayload.checkImgBase64.substring(0, 100) + '... (truncated)';
    }
    
    console.log('[Device Scan] ===== SCAN RECEIVED =====');
    console.log('[Device Scan] Client IP:', clientIPClean);
    console.log('[Device Scan] Request from:', req.headers['x-forwarded-for'] || clientIP);
    console.log('[Device Scan] RAW SCAN PAYLOAD:', JSON.stringify(logPayload, null, 2));
    console.log('[Device Scan] Device Key:', payload.deviceKey);
    console.log('[Device Scan] Person SN:', payload.personSn);
    console.log('[Device Scan] Person Name:', payload.personName || payload.name);
    console.log('[Device Scan] Record Time:', payload.recordTime);
    console.log('[Device Scan] Result Flag:', payload.resultFlag);
    
    // Special handling for device at IP 192.168.31.49
    if (clientIPClean === '192.168.31.49' || clientIP.includes('192.168.31.49')) {
      console.log('[Device Scan] ⭐ RECEIVED FROM DEVICE IP 192.168.31.49 (Port 10010)');
    }
    
    console.log('[Device Scan] =========================');
    
    const {
      deviceKey,
      recordId,
      personSn,
      personName,
      name,
      personType,
      faceFlag,
      palmFlag,
      cardFlag,
      fingerFlag,
      resultFlag,
      strangerFlag,
      recordTime,
      checkImgUrl,
      checkImgBase64,
      temperature,
      maskFlag,
      openDoorFlag,
      attach
    } = payload;
    
    // Basic validation - deviceKey is required
    if (!deviceKey || deviceKey.trim() === '') {
      console.warn('[Device Scan] Missing deviceKey');
      // Still return OK to prevent re-upload storm
      return res.status(200).send('OK');
    }
    
    const trimmedDeviceKey = deviceKey.trim();
    
    // IMPORTANT: Detect if this is a QUERY request from frontend (not a scan from device)
    // Query requests have: limit, offset, but NO recordTime, NO personSn
    // Scan requests from device have: recordTime, personSn, personName, resultFlag, etc.
    const isQueryRequest = (payload.limit !== undefined || payload.offset !== undefined) && 
                          !recordTime && 
                          !personSn && 
                          !recordId;
    
    if (isQueryRequest) {
      console.warn('[Device Scan] ⚠️  Detected QUERY request (not a scan). This should use /api/device/scan/records endpoint instead.');
      console.warn('[Device Scan] Payload has limit/offset but no recordTime/personSn. Ignoring.');
      // Return OK but don't save to database
      return res.status(200).send('OK');
    }
    
    // Deduplication: Check if record already exists
    let existingRecord = null;
    
    if (recordId && recordId.toString().trim() !== '') {
      // Use recordId for deduplication if available
      existingRecord = await db.DeviceScanRecord.findOne({
        where: {
          deviceKey: trimmedDeviceKey,
          recordId: recordId.toString().trim()
        }
      });
    } else if (personSn && recordTime) {
      // Use deviceKey + personSn + recordTime for deduplication (with ±5 seconds tolerance)
      const recordTimeNum = parseInt(recordTime);
      const timeTolerance = 5000; // 5 seconds in milliseconds
      
      existingRecord = await db.DeviceScanRecord.findOne({
        where: {
          deviceKey: trimmedDeviceKey,
          personSn: personSn.toString().trim(),
          recordTime: {
            [db.Sequelize.Op.between]: [recordTimeNum - timeTolerance, recordTimeNum + timeTolerance]
          }
        }
      });
    }
    
    if (existingRecord) {
      console.log('[Device Scan] Duplicate record detected, ignoring:', {
        deviceKey: trimmedDeviceKey,
        recordId: recordId || 'N/A',
        personSn: personSn || 'N/A'
      });
      // Return OK to prevent re-upload
      return res.status(200).send('OK');
    }
    
    // Convert recordTime to Date if available
    let recordTimeTs = null;
    if (recordTime) {
      const recordTimeNum = parseInt(recordTime);
      if (!isNaN(recordTimeNum) && recordTimeNum > 0) {
        recordTimeTs = new Date(recordTimeNum);
      }
    }
    
    // Handle image storage (optional - can be done async later)
    let storedImgPath = null;
    if (checkImgBase64 && checkImgBase64.trim() !== '') {
      // Remove data:image/...;base64, prefix if present
      const base64Data = checkImgBase64.replace(/^data:image\/\w+;base64,/, '').trim();
      if (base64Data) {
        // For now, just store the base64 in DB
        // In production, you might want to decode and save to disk/storage
        storedImgPath = 'base64_stored'; // Flag that image is stored as base64
      }
    } else if (checkImgUrl && checkImgUrl.trim() !== '') {
      storedImgPath = checkImgUrl.trim();
    }
    
    // Prepare record data
    const recordData = {
      deviceKey: trimmedDeviceKey,
      recordId: recordId ? recordId.toString().trim() : null,
      personSn: personSn ? personSn.toString().trim() : null,
      personName: (personName || name) ? (personName || name).toString().trim() : null,
      personType: personType ? parseInt(personType) : null,
      faceFlag: faceFlag ? parseInt(faceFlag) : 0,
      palmFlag: palmFlag ? parseInt(palmFlag) : 0,
      cardFlag: cardFlag ? parseInt(cardFlag) : 0,
      fingerFlag: fingerFlag ? parseInt(fingerFlag) : 0,
      resultFlag: resultFlag ? parseInt(resultFlag) : null,
      strangerFlag: strangerFlag ? parseInt(strangerFlag) : 0,
      recordTime: recordTime ? parseInt(recordTime) : null,
      recordTimeTs: recordTimeTs,
      checkImgUrl: checkImgUrl ? checkImgUrl.trim() : null,
      storedImgPath: storedImgPath,
      checkImgBase64: checkImgBase64 && checkImgBase64.trim() !== '' ? checkImgBase64.trim() : null,
      temperature: temperature ? temperature.toString().trim() : null,
      maskFlag: maskFlag ? parseInt(maskFlag) : null,
      openDoorFlag: openDoorFlag ? parseInt(openDoorFlag) : null,
      attach: attach ? attach.toString() : null,
      rawPayload: payload // Store raw payload for audit
    };
    
    // Save to database
    const newRecord = await db.DeviceScanRecord.create(recordData);
    
    console.log('[Device Scan] Record saved:', {
      id: newRecord.id,
      deviceKey: trimmedDeviceKey,
      personSn: recordData.personSn,
      recordTime: recordData.recordTime,
      clientIP: clientIPClean
    });
    
    // Special log for device at IP 192.168.31.49
    if (clientIPClean === '192.168.31.49' || clientIP.includes('192.168.31.49')) {
      console.log('[Device Scan] ✅ Successfully saved record from device 192.168.31.49:10010');
    }
    
    // Return OK immediately (device expects this to prevent re-upload)
    // According to documentation, device will re-upload if response is not "correct string"
    res.status(200).send('OK');
    
  } catch (error) {
    console.error('[Device Scan] Error:', error);
    // Still return OK to prevent device from re-uploading
    // Log error for debugging
    res.status(200).send('OK');
  }
};

// Get device scan records from database (OLD - using callback database)
const getDeviceScanRecords = async (req, res) => {
  try {
    const { 
      deviceKey, 
      personSn, 
      startDate, 
      endDate,
      limit = 100,
      offset = 0
    } = req.body;
    
    console.log('[Get Scan Records] Query request:', {
      deviceKey: deviceKey || 'N/A',
      personSn: personSn || 'N/A',
      startDate: startDate || 'N/A',
      endDate: endDate || 'N/A',
      limit,
      offset
    });
    
    // Build where clause
    const where = {};
    
    if (deviceKey && deviceKey.trim() !== '') {
      where.deviceKey = deviceKey.trim();
    }
    
    if (personSn && personSn.trim() !== '') {
      where.personSn = personSn.trim();
    }
    
    if (startDate || endDate) {
      where.recordTimeTs = {};
      
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        where.recordTimeTs[db.Sequelize.Op.gte] = start;
      }
      
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.recordTimeTs[db.Sequelize.Op.lte] = end;
      }
    }
    
    // NO DEFAULT DATE FILTER - show all records
    // This allows records with null recordTimeTs to be shown
    // User can filter by date if needed
    
    // Get records
    // Order by: created_at DESC (most recent first), then id DESC
    // We use created_at instead of recordTimeTs because recordTimeTs can be null
    const records = await db.DeviceScanRecord.findAndCountAll({
      where,
      order: [['created_at', 'DESC'], ['id', 'DESC']],
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0
    });
    
    console.log('[Get Scan Records] Query result:', {
      totalCount: records.count,
      returnedRows: records.rows.length,
      sampleData: records.rows.length > 0 ? {
        id: records.rows[0].id,
        personSn: records.rows[0].personSn,
        personName: records.rows[0].personName,
        recordTime: records.rows[0].recordTime
      } : 'No data'
    });
    
    // Format response
    const formattedRecords = records.rows.map(record => ({
      id: record.id,
      deviceKey: record.deviceKey,
      recordId: record.recordId,
      personSn: record.personSn,
      personName: record.personName,
      personType: record.personType,
      faceFlag: record.faceFlag,
      palmFlag: record.palmFlag,
      cardFlag: record.cardFlag,
      fingerFlag: record.fingerFlag,
      resultFlag: record.resultFlag,
      strangerFlag: record.strangerFlag,
      recordTime: record.recordTime,
      recordTimeTs: record.recordTimeTs,
      checkImgUrl: record.checkImgUrl,
      storedImgPath: record.storedImgPath,
      temperature: record.temperature,
      maskFlag: record.maskFlag,
      openDoorFlag: record.openDoorFlag,
      createdAt: record.created_at
    }));
    
    res.json({
      records: formattedRecords,
      total: records.count,
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0
    });
    
  } catch (error) {
    console.error('[Get Device Scan Records] Error:', error);
    res.status(500).json({ 
      message: error.message || 'Gagal mengambil data log scan',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Get record list from middleware using /api/record/findList (PULL DATA)
// According to documentation: POST http://<middleware-ip>:8190/api/record/findList
// Content-Type: application/x-www-form-urlencoded
// Body: deviceKey, secret, startTime, endTime (Unix timestamp 13 digit milliseconds)
const getRecordFindList = async (req, res) => {
  try {
    const { 
      middlewareIP, 
      deviceKey, 
      secret, 
      startTime, 
      endTime 
    } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!startTime) missing.push('Start Time');
    if (!endTime) missing.push('End Time');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    
    // Convert startTime and endTime to Unix timestamp (13 digit milliseconds)
    // If they are Date strings, convert to timestamp
    // If they are already numbers, use as is
    let startTimeMs, endTimeMs;
    
    if (typeof startTime === 'string') {
      const startDate = new Date(startTime);
      startTimeMs = startDate.getTime();
    } else if (typeof startTime === 'number') {
      // If it's 10 digits, it's seconds, convert to milliseconds
      startTimeMs = startTime.toString().length === 10 ? startTime * 1000 : startTime;
    } else {
      return res.status(400).json({ 
        message: 'Start Time format tidak valid' 
      });
    }
    
    if (typeof endTime === 'string') {
      const endDate = new Date(endTime);
      endTimeMs = endDate.getTime();
    } else if (typeof endTime === 'number') {
      // If it's 10 digits, it's seconds, convert to milliseconds
      endTimeMs = endTime.toString().length === 10 ? endTime * 1000 : endTime;
    } else {
      return res.status(400).json({ 
        message: 'End Time format tidak valid' 
      });
    }
    
    // Ensure timestamps are 13 digits (milliseconds)
    if (startTimeMs.toString().length !== 13) {
      return res.status(400).json({ 
        message: 'Start Time harus dalam format Unix timestamp 13 digit (milliseconds)' 
      });
    }
    
    if (endTimeMs.toString().length !== 13) {
      return res.status(400).json({ 
        message: 'End Time harus dalam format Unix timestamp 13 digit (milliseconds)' 
      });
    }
    
    // Build form data for x-www-form-urlencoded
    const formData = {
      deviceKey: trimmedKey,
      secret: trimmedSecret,
      startTime: startTimeMs.toString(),
      endTime: endTimeMs.toString()
    };
    
    const baseUrl = buildMiddlewareBaseUrl(trimmedIP);
    console.log('[Get Record FindList] Calling middleware:', {
      url: baseUrl ? `${baseUrl}/api/record/findList` : 'N/A',
      deviceKey: trimmedKey,
      startTime: startTimeMs,
      endTime: endTimeMs,
      startTimeDate: new Date(startTimeMs).toISOString(),
      endTimeDate: new Date(endTimeMs).toISOString()
    });
    
    // Call middleware API using callMiddlewareAPI helper
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'record', 'findList', {
      startTime: startTimeMs.toString(),
      endTime: endTimeMs.toString()
    });
    
    console.log('[Get Record FindList] Middleware response:', {
      code: result.code,
      success: result.success,
      msg: result.msg,
      dataLength: result.data ? (Array.isArray(result.data) ? result.data.length : 0) : 0
    });
    
    if (result.code === '000' || result.code === '0') {
      // Format response data
      const records = Array.isArray(result.data) ? result.data : [];
      
      res.json({
        records: records,
        total: records.length,
        code: result.code,
        msg: result.msg || 'Success'
      });
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal mengambil data log dari middleware', 
        code: result.code 
      });
    }
    
  } catch (error) {
    console.error('[Get Record FindList] Error:', error);
    
    if (error.response) {
      const errorData = error.response.data || {};
      const errorMsg = errorData.msg || error.response.statusText || 'Middleware API error';
      console.error('[Get Record FindList] Middleware API error:', {
        status: error.response.status,
        code: errorData.code,
        msg: errorData.msg,
        data: errorData
      });
      res.status(400).json({ 
        message: errorMsg,
        code: errorData.code 
      });
    } else if (error.request) {
      console.error('[Get Record FindList] No response from middleware:', error.message);
      res.status(500).json({ 
        message: 'Tidak dapat terhubung ke middleware server. Pastikan middleware server berjalan.' 
      });
    } else {
      console.error('[Get Record FindList] Request setup error:', error.message);
      res.status(500).json({ 
        message: error.message || 'Error menghubungi middleware server' 
      });
    }
  }
};

// Set device callback URL (sevUploadRecRecordUrl)
// This configures the device to send scan logs to our backend
const setDeviceCallbackUrl = async (req, res) => {
  try {
    const { 
      middlewareIP, 
      deviceKey, 
      secret,
      callbackUrl 
    } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!callbackUrl || callbackUrl.trim() === '') missing.push('Callback URL');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Trim values - middlewareIP bisa kosong/null untuk auto-detect
    const trimmedIP = middlewareIP ? middlewareIP.trim() : null;
    const trimmedKey = deviceKey.trim();
    const trimmedSecret = secret.trim();
    const trimmedCallbackUrl = callbackUrl.trim();
    
    // Prepare form data for setSevConfig
    // According to documentation: sevUploadRecRecordUrl and sevUploadRecSnapshotEnable
    const formData = {
      sevUploadRecRecordUrl: trimmedCallbackUrl,
      sevUploadRecSnapshotEnable: '1' // Enable snapshot upload
    };
    
    console.log('[Set Device Callback] Setting callback URL:', {
      deviceKey: trimmedKey,
      callbackUrl: trimmedCallbackUrl,
      middlewareIP: trimmedIP
    });
    
    // Call middleware API: /api/device/setSevConfig
    const result = await callMiddlewareAPI(trimmedIP, trimmedKey, trimmedSecret, 'device', 'setSevConfig', formData);
    
    if (result.code === '000' && result.success) {
      res.json({ 
        message: 'Callback URL berhasil dikonfigurasi',
        callbackUrl: trimmedCallbackUrl,
        data: result.data || {}
      });
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal mengkonfigurasi callback URL', 
        code: result.code 
      });
    }
  } catch (error) {
    console.error('[Set Device Callback] Error:', error);
    res.status(500).json({ 
      message: error.message || 'Gagal mengkonfigurasi callback URL' 
    });
  }
};

module.exports = {
  getDeviceInfo,
  getPersons,
  getAttendanceRecords,
  getAccessGroups,
  syncUsersToDevice,
  mergePerson,
  deletePerson,
  getFaceData,
  deleteFace,
  addPerson,
  updatePerson,
  registerFace,
  registerPalm,
  syncDeviceTime,
  restartDevice,
  getRecords,
  handleDeviceScan,
  getDeviceScanRecords,
  getRecordFindList,
  setDeviceCallbackUrl
};

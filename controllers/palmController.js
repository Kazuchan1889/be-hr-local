const axios = require('axios');
const querystring = require('querystring');

// Helper function to call middleware API (reuse from deviceController)
async function callMiddlewareAPI(middlewareIP, deviceKey, secret, module, action, data = {}) {
  const url = `http://${middlewareIP}:8190/api/${module}/${action}`;
  
  // Add deviceKey and secret to all requests
  const formData = {
    deviceKey: deviceKey.trim(),
    secret: secret.trim(),
    ...data
  };
  
  // Remove empty values
  Object.keys(formData).forEach(key => {
    if (formData[key] === '' || formData[key] === null || formData[key] === undefined) {
      delete formData[key];
    }
  });
  
  const formBody = querystring.stringify(formData);
  
  console.log('[Palm API] Calling middleware:', {
    url,
    deviceKey,
    action,
    dataKeys: Object.keys(data)
  });
  
  try {
    const response = await axios.post(url, formBody, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      timeout: 30000
    });
    
    console.log('[Palm API] Response:', {
      code: response.data?.code,
      success: response.data?.success,
      msg: response.data?.msg
    });
    
    return response.data;
  } catch (error) {
    console.error('[Palm API] Error:', {
      message: error.message,
      response: error.response?.data
    });
    throw error;
  }
}

// Register Palm (Single)
// POST /api/palm/register
const registerPalm = async (req, res) => {
  try {
    console.log('[Palm Register] Request received:', {
      body: Object.keys(req.body),
      hasMiddlewareIP: !!req.body.middlewareIP,
      hasDeviceKey: !!req.body.deviceKey,
      hasSecret: !!req.body.secret,
      hasPersonSn: !!req.body.personSn,
      hasPalmId: !!req.body.palmId,
      hasPalmNum: !!req.body.palmNum,
      hasFeature: !!req.body.feature
    });
    
    const { 
      middlewareIP, 
      deviceKey, 
      secret, 
      personSn, 
      palmId, 
      palmNum, 
      feature 
    } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') {
      console.error('[Palm Register] Middleware IP missing:', middlewareIP);
      missing.push('Middleware IP');
    }
    if (!deviceKey || deviceKey.trim() === '') {
      console.error('[Palm Register] Device Key missing:', deviceKey);
      missing.push('Device Key');
    }
    if (!secret || secret.trim() === '') {
      console.error('[Palm Register] Secret missing');
      missing.push('Secret');
    }
    if (!personSn || personSn.trim() === '') {
      console.error('[Palm Register] Person SN missing:', personSn);
      missing.push('Person SN');
    }
    if (!palmId || palmId.trim() === '') {
      console.error('[Palm Register] Palm ID missing:', palmId);
      missing.push('Palm ID');
    }
    if (!palmNum) {
      console.error('[Palm Register] Palm Number missing:', palmNum);
      missing.push('Palm Number');
    }
    if (!feature || feature.trim() === '') {
      console.error('[Palm Register] Feature missing, length:', feature ? feature.length : 0);
      missing.push('Feature');
    }
    
    if (missing.length > 0) {
      console.error('[Palm Register] Validation failed:', missing);
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    console.log('[Palm Register] Validation passed:', {
      personSn: personSn.trim(),
      palmId: palmId.trim(),
      palmNum: parseInt(palmNum),
      featureLength: feature.length
    });
    
    // Prepare palm merge list (single item)
    const palmMergeList = [{
      personSn: personSn.trim(),
      palmId: palmId.trim(),
      palmNum: parseInt(palmNum),
      feature: feature.trim()
    }];
    
    // Call middleware
    const result = await callMiddlewareAPI(
      middlewareIP.trim(), 
      deviceKey.trim(), 
      secret.trim(), 
      'palm', 
      'merge', 
      {
        palmMergeList: JSON.stringify(palmMergeList)
      }
    );
    
    if (result.code === '000' && result.success) {
      res.json({ 
        message: 'Palm berhasil didaftarkan', 
        data: result.data || {},
        code: result.code
      });
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal mendaftarkan palm', 
        code: result.code 
      });
    }
  } catch (error) {
    console.error('[Register Palm] Error:', error);
    if (error.response) {
      const errorData = error.response.data || {};
      res.status(400).json({ 
        message: errorData.msg || 'Middleware API error',
        code: errorData.code 
      });
    } else {
      res.status(500).json({ 
        message: error.message || 'Gagal mendaftarkan palm' 
      });
    }
  }
};

// Batch Register Palm
// POST /api/palm/batch-register
const batchRegisterPalm = async (req, res) => {
  try {
    const { 
      middlewareIP, 
      deviceKey, 
      secret, 
      palmMergeList 
    } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!palmMergeList || !Array.isArray(palmMergeList) || palmMergeList.length === 0) {
      missing.push('Palm Merge List');
    }
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Validate each palm in the list
    for (let i = 0; i < palmMergeList.length; i++) {
      const palm = palmMergeList[i];
      if (!palm.personSn || !palm.palmId || !palm.palmNum || !palm.feature) {
        return res.status(400).json({ 
          message: `Palm item ${i + 1}: personSn, palmId, palmNum, dan feature wajib diisi`
        });
      }
    }
    
    // Call middleware
    const result = await callMiddlewareAPI(
      middlewareIP.trim(), 
      deviceKey.trim(), 
      secret.trim(), 
      'palm', 
      'merge', 
      {
        palmMergeList: JSON.stringify(palmMergeList)
      }
    );
    
    if (result.code === '000' && result.success) {
      res.json({ 
        message: `Berhasil batch register ${palmMergeList.length} palm`, 
        data: result.data || [],
        code: result.code
      });
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal batch register palm', 
        code: result.code 
      });
    }
  } catch (error) {
    console.error('[Batch Register Palm] Error:', error);
    if (error.response) {
      const errorData = error.response.data || {};
      res.status(400).json({ 
        message: errorData.msg || 'Middleware API error',
        code: errorData.code 
      });
    } else {
      res.status(500).json({ 
        message: error.message || 'Gagal batch register palm' 
      });
    }
  }
};

// Delete Palm
// POST /api/palm/delete
const deletePalm = async (req, res) => {
  try {
    const { 
      middlewareIP, 
      deviceKey, 
      secret, 
      personSn, 
      palmId 
    } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personSn || personSn.trim() === '') missing.push('Person SN');
    if (!palmId || palmId.trim() === '') missing.push('Palm ID');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Call middleware
    const result = await callMiddlewareAPI(
      middlewareIP.trim(), 
      deviceKey.trim(), 
      secret.trim(), 
      'palm', 
      'delete', 
      {
        personSn: personSn.trim(),
        palmId: palmId.trim()
      }
    );
    
    if (result.code === '000' && result.success) {
      res.json({ 
        message: 'Palm berhasil dihapus', 
        data: result.data || {},
        code: result.code
      });
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal menghapus palm', 
        code: result.code 
      });
    }
  } catch (error) {
    console.error('[Delete Palm] Error:', error);
    if (error.response) {
      const errorData = error.response.data || {};
      res.status(400).json({ 
        message: errorData.msg || 'Middleware API error',
        code: errorData.code 
      });
    } else {
      res.status(500).json({ 
        message: error.message || 'Gagal menghapus palm' 
      });
    }
  }
};

// Find/Search Palm
// POST /api/palm/find
const findPalm = async (req, res) => {
  try {
    const { 
      middlewareIP, 
      deviceKey, 
      secret, 
      personSn 
    } = req.body;
    
    // Validate required fields
    const missing = [];
    if (!middlewareIP || middlewareIP.trim() === '') missing.push('Middleware IP');
    if (!deviceKey || deviceKey.trim() === '') missing.push('Device Key');
    if (!secret || secret.trim() === '') missing.push('Secret');
    if (!personSn || personSn.trim() === '') missing.push('Person SN');
    
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `${missing.join(', ')} wajib diisi`,
        missing: missing
      });
    }
    
    // Call middleware
    const result = await callMiddlewareAPI(
      middlewareIP.trim(), 
      deviceKey.trim(), 
      secret.trim(), 
      'palm', 
      'find', 
      {
        personSn: personSn.trim()
      }
    );
    
    if (result.code === '000' && result.success) {
      res.json({ 
        message: 'Berhasil mengambil data palm', 
        data: result.data || [],
        code: result.code
      });
    } else {
      res.status(400).json({ 
        message: result.msg || 'Gagal mengambil data palm', 
        code: result.code 
      });
    }
  } catch (error) {
    console.error('[Find Palm] Error:', error);
    if (error.response) {
      const errorData = error.response.data || {};
      res.status(400).json({ 
        message: errorData.msg || 'Middleware API error',
        code: errorData.code 
      });
    } else {
      res.status(500).json({ 
        message: error.message || 'Gagal mengambil data palm' 
      });
    }
  }
};

module.exports = {
  registerPalm,
  batchRegisterPalm,
  deletePalm,
  findPalm
};


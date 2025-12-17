/**
 * Test Multiple Formats for person/merge
 * 
 * Try different parameter formats to find the correct one
 */

const axios = require('axios');
const querystring = require('querystring');

const config = {
  middlewareIP: '192.168.31.231',
  deviceKey: '30EC19CE8B9D2A49',
  secret: '123456'
};

const testPersonSn = `TST${Date.now().toString().substring(-6)}`;
const testName = 'Test User';

async function testFormat(formatName, formData) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`🧪 Testing Format: ${formatName}`);
  console.log('='.repeat(80));
  
  const formBody = querystring.stringify(formData);
  console.log('📤 Form Data:', formData);
  console.log('📤 Form Body:', formBody);
  console.log('');
  
  try {
    const response = await axios.post(
      `http://${config.middlewareIP}:8190/api/person/merge`,
      formBody,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );
    
    console.log('📥 Response:', {
      code: response.data?.code,
      success: response.data?.success,
      msg: response.data?.msg
    });
    
    if (response.data?.code === '000' || response.data?.code === '0' || response.data?.success === true) {
      console.log(`✅ SUCCESS with format: ${formatName}`);
      return true;
    } else {
      console.log(`❌ FAILED: ${response.data?.msg || 'Unknown error'}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ERROR: ${error.response?.data?.msg || error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('\n🚀 Testing person/merge with different formats\n');
  console.log(`Test Person: sn=${testPersonSn}, name=${testName}\n`);
  
  const formats = [
    {
      name: 'Format 1: personList with personSn',
      data: {
        deviceKey: config.deviceKey,
        secret: config.secret,
        personList: JSON.stringify([{
          personSn: testPersonSn,
          name: testName
        }])
      }
    },
    {
      name: 'Format 2: personList with sn',
      data: {
        deviceKey: config.deviceKey,
        secret: config.secret,
        personList: JSON.stringify([{
          sn: testPersonSn,
          name: testName
        }])
      }
    },
    {
      name: 'Format 3: Flat parameters with personSn',
      data: {
        deviceKey: config.deviceKey,
        secret: config.secret,
        personSn: testPersonSn,
        name: testName
      }
    },
    {
      name: 'Format 4: Flat parameters with sn',
      data: {
        deviceKey: config.deviceKey,
        secret: config.secret,
        sn: testPersonSn,
        name: testName
      }
    },
    {
      name: 'Format 5: personList array (not stringified)',
      data: {
        deviceKey: config.deviceKey,
        secret: config.secret,
        personList: [{
          personSn: testPersonSn,
          name: testName
        }]
      }
    },
    {
      name: 'Format 6: Mixed - personSn at top level + personList',
      data: {
        deviceKey: config.deviceKey,
        secret: config.secret,
        personSn: testPersonSn,
        personList: JSON.stringify([{
          personSn: testPersonSn,
          name: testName
        }])
      }
    }
  ];
  
  for (const format of formats) {
    const success = await testFormat(format.name, format.data);
    if (success) {
      console.log('\n🎉 FOUND WORKING FORMAT! Use this format.\n');
      break;
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1s between tests
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('🏁 All tests completed');
  console.log('='.repeat(80) + '\n');
  
  process.exit(0);
}

runTests();


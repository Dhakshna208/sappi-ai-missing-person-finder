const alertService = require('./services/alertService');
require('dotenv').config();

async function testEmail() {
    console.log('Sending test email via Brevo...');
    const testMatch = {
        confidence: 0.958,
        location: 'Test City Park',
        uploaderEmail: 'informant@example.com',
        source: 'Automated Test'
    };

    // Change this to your real email to verify receipt
    const recipient = 'dhakshna208@gmail.com';

    const success = await alertService.sendMatchAlert(recipient, testMatch);

    if (success) {
        console.log('✅ Success! Check your inbox (at ' + recipient + ').');
    } else {
        console.log('❌ Failed. Check the error logs above.');
    }
    process.exit();
}

testEmail();

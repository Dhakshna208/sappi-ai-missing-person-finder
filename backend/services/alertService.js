const nodemailer = require('nodemailer');

// Create a transporter using Ethereal credentials from .env
const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: process.env.ETHEREAL_USER,
        pass: process.env.ETHEREAL_PASS
    }
});

/**
 * Sends an email alert when a missing person match is found using Ethereal Email.
 * @param {string} recipientEmail - User to notify
 * @param {object} matchData - Details about the match (name, confidence, location)
 * @param {string} imageUrl - (Optional) URL or path to the matched image
 */
const sendMatchAlert = async (recipientEmail, matchData, imageUrl) => {
    if (!recipientEmail) {
        console.log("⚠️ No recipient email provided for alert.");
        return;
    }

    // Extract imageUrl from matchData if not provided explicitly
    const finalImageUrl = imageUrl || matchData.imageUrl;
    const imageHtml = finalImageUrl ? `<img src="${finalImageUrl}" alt="Matched Person" style="max-width: 300px; border-radius: 8px; margin: 10px 0;" />` : '';

    const mailOptions = {
        from: '"Missing Person Finder" <alerts@missingpersonfinder.com>',
        to: recipientEmail,
        subject: "Urgent: Missing Person Match Found!",
        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4;">
            <div style="max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #3b82f6 0%, #652dd4ff 100%); padding: 30px 20px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Match Found</h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">New potential identification in our system</p>
                </div>

                <!-- Main Content -->
                <div style="padding: 30px;">
                    <p style="font-size: 16px; margin-bottom: 25px;">Hello,</p>
                    <p style="font-size: 16px; margin-bottom: 25px; color: #555;">
                        We have detected a strong match for your missing person case. Please review the details below carefully.
                    </p>

                    <!-- Confidence Badge -->
                    <div style="text-align: center; margin-bottom: 30px;">
                        <span style="background-color: #dcfce7; color: #166534; padding: 8px 16px; border-radius: 50px; font-weight: bold; font-size: 18px; border: 1px solid #bbf7d0;">
                            ${(matchData.confidence * 100).toFixed(1)}% Similarity Score
                        </span>
                    </div>



                    <!-- Details Card -->
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px;">
                        <h3 style="margin-top: 0; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 15px;">📍 Match Details</h3>
                        
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; color: #64748b; width: 140px; font-weight: 500;">Location:</td>
                                <td style="padding: 8px 0; color: #334155; font-weight: 600;">${matchData.location || 'Unknown'}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Time Found:</td>
                                <td style="padding: 8px 0; color: #334155;">${new Date().toLocaleString()}</td>
                            </tr>
                        </table>
                    </div>

                    <!-- Contact Info -->
                    <div style="margin-top: 25px; background-color: #eff6ff; border: 1px solid #dbeafe; border-radius: 8px; padding: 20px;">
                        <h3 style="margin-top: 0; color: #1e40af; border-bottom: 2px solid #dbeafe; padding-bottom: 10px; margin-bottom: 15px;">📞 Contact Information</h3>
                        <p style="margin: 0 0 10px 0; font-size: 14px; color: #1e3a8a;">Use the information below to reach out regarding this match:</p>
                        
                        <table style="width: 100%; border-collapse: collapse;">
                             <tr>
                                <td style="padding: 8px 0; color: #64748b; width: 140px; font-weight: 500;">Email:</td>
                                <td style="padding: 8px 0; color: #334155; font-weight: 600;">
                                    <a href="mailto:${matchData.uploaderEmail}" style="color: #2563eb; text-decoration: none;">${matchData.uploaderEmail || 'N/A'}</a>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #64748b; font-weight: 500;">Phone:</td>
                                <td style="padding: 8px 0; color: #334155; font-weight: 600;">
                                    <a href="tel:${matchData.uploaderPhone}" style="color: #2563eb; text-decoration: none;">${matchData.uploaderPhone || 'N/A'}</a>
                                </td>
                            </tr>
                        </table>
                    </div>

                    <div style="margin-top: 30px; text-align: center;">
                        <a href="http://localhost:5173" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; fontWeight: bold; display: inline-block;">View in Dashboard</a>
                    </div>
                </div>

                <!-- Footer -->
                <div style="background-color: #334155; color: #94a3b8; padding: 20px; text-align: center; font-size: 12px;">
                    <p style="margin: 0;">Missing Person Finder System</p>
                    <p style="margin: 5px 0 0 0;">thank you!.</p>
                </div>
            </div>
        </body>
        </html>
        `

    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ [Ethereal] Alert Email sent!');
        console.log('🔗 View Email Preview URL:', nodemailer.getTestMessageUrl(info));
        return info;
    } catch (error) {
        console.error('❌ Error sending alert email:', error);
    }
};

/**
 * (Optional) placeholder for SMS
 */
const sendSMSAlert = async (phoneNumber, matchData) => {
    console.log(`[SMS Simulation] Sending SMS to ${phoneNumber}: Match found with ${matchData.confidence}% confidence!`);
};

module.exports = { sendMatchAlert, sendSMSAlert };

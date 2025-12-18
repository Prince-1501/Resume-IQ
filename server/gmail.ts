import { google } from 'googleapis';
import type { ResumeAnalysisResult } from '@shared/schema';

// Gmail integration using Replit's connection system
let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-mail',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Gmail not connected');
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
async function getUncachableGmailClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

function generateEmailHtml(analysis: ResumeAnalysisResult, jobRole?: string): string {
  const roleText = jobRole ? `for ${jobRole}` : 'based on general best practices';
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ResumeIQ Analysis Report</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 32px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">ResumeIQ</h1>
              <p style="margin: 8px 0 0; color: rgba(255, 255, 255, 0.9); font-size: 14px;">AI Resume Analysis Report</p>
            </td>
          </tr>
          
          <!-- Score Section -->
          <tr>
            <td style="padding: 40px 32px; text-align: center; border-bottom: 1px solid #e5e5e5;">
              <div style="display: inline-block; width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, ${analysis.score >= 70 ? '#22c55e' : analysis.score >= 50 ? '#eab308' : '#ef4444'} 0%, ${analysis.score >= 70 ? '#16a34a' : analysis.score >= 50 ? '#ca8a04' : '#dc2626'} 100%); padding: 8px;">
                <div style="width: 100%; height: 100%; border-radius: 50%; background-color: #ffffff; display: flex; align-items: center; justify-content: center;">
                  <span style="font-size: 42px; font-weight: 800; color: ${analysis.score >= 70 ? '#22c55e' : analysis.score >= 50 ? '#eab308' : '#ef4444'};">${analysis.score}</span>
                </div>
              </div>
              <p style="margin: 16px 0 0; font-size: 18px; font-weight: 600; color: #171717;">Your Resume Score</p>
              <p style="margin: 8px 0 0; font-size: 14px; color: #737373;">Evaluated ${roleText}</p>
            </td>
          </tr>
          
          <!-- Overall Summary -->
          <tr>
            <td style="padding: 32px; border-bottom: 1px solid #e5e5e5;">
              <h2 style="margin: 0 0 12px; font-size: 18px; font-weight: 600; color: #171717;">Overall Summary</h2>
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #525252;">${analysis.overallSummary}</p>
            </td>
          </tr>
          
          <!-- Strengths -->
          <tr>
            <td style="padding: 32px; border-bottom: 1px solid #e5e5e5;">
              <h2 style="margin: 0 0 16px; font-size: 18px; font-weight: 600; color: #171717;">
                <span style="color: #22c55e;">★</span> Strengths
              </h2>
              <ul style="margin: 0; padding: 0; list-style: none;">
                ${analysis.strengths.map(s => `
                  <li style="margin-bottom: 12px; padding-left: 24px; position: relative; font-size: 14px; line-height: 1.5; color: #404040;">
                    <span style="position: absolute; left: 0; color: #22c55e;">✓</span>
                    ${s}
                  </li>
                `).join('')}
              </ul>
            </td>
          </tr>
          
          <!-- Missing Skills -->
          <tr>
            <td style="padding: 32px; border-bottom: 1px solid #e5e5e5;">
              <h2 style="margin: 0 0 16px; font-size: 18px; font-weight: 600; color: #171717;">
                <span style="color: #ef4444;">!</span> Missing Skills/Sections
              </h2>
              <ul style="margin: 0; padding: 0; list-style: none;">
                ${analysis.missingSkills.map(s => `
                  <li style="margin-bottom: 12px; padding-left: 24px; position: relative; font-size: 14px; line-height: 1.5; color: #404040;">
                    <span style="position: absolute; left: 0; color: #ef4444;">•</span>
                    ${s}
                  </li>
                `).join('')}
              </ul>
            </td>
          </tr>
          
          <!-- Suggestions -->
          <tr>
            <td style="padding: 32px; border-bottom: 1px solid #e5e5e5;">
              <h2 style="margin: 0 0 16px; font-size: 18px; font-weight: 600; color: #171717;">
                <span style="color: #f59e0b;">💡</span> Improvement Suggestions
              </h2>
              <ul style="margin: 0; padding: 0; list-style: none;">
                ${analysis.suggestions.map((s, i) => `
                  <li style="margin-bottom: 12px; padding-left: 24px; position: relative; font-size: 14px; line-height: 1.5; color: #404040;">
                    <span style="position: absolute; left: 0; color: #f59e0b; font-weight: 600;">${i + 1}.</span>
                    ${s}
                  </li>
                `).join('')}
              </ul>
            </td>
          </tr>
          
          <!-- ATS Feedback -->
          <tr>
            <td style="padding: 32px; border-bottom: 1px solid #e5e5e5;">
              <h2 style="margin: 0 0 16px; font-size: 18px; font-weight: 600; color: #171717;">
                <span style="color: #3b82f6;">🛡</span> ATS Optimization Tips
              </h2>
              <ul style="margin: 0; padding: 0; list-style: none;">
                ${analysis.atsFeedback.map(s => `
                  <li style="margin-bottom: 12px; padding-left: 24px; position: relative; font-size: 14px; line-height: 1.5; color: #404040;">
                    <span style="position: absolute; left: 0; color: #3b82f6;">→</span>
                    ${s}
                  </li>
                `).join('')}
              </ul>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 32px; background-color: #fafafa; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #737373;">
                Thank you for using <strong>ResumeIQ</strong>
              </p>
              <p style="margin: 8px 0 0; font-size: 12px; color: #a3a3a3;">
                AI-powered resume analysis to help you land your dream job
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function sendAnalysisEmail(
  recipientEmail: string,
  analysis: ResumeAnalysisResult,
  jobRole?: string
): Promise<boolean> {
  try {
    const gmail = await getUncachableGmailClient();
    
    const subject = `Your ResumeIQ Analysis Report - Score: ${analysis.score}/100`;
    const htmlBody = generateEmailHtml(analysis, jobRole);
    
    // Create the email message
    const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString('base64')}?=`;
    const messageParts = [
      `To: ${recipientEmail}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      `Subject: ${utf8Subject}`,
      '',
      htmlBody
    ];
    const message = messageParts.join('\r\n');
    
    // Encode the message as base64url
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    
    await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: encodedMessage
      }
    });
    
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

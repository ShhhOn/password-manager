export async function sendOtpSms(
  phoneNumber: string,
  code: string
): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID;

  if (!accountSid || !authToken || !verifySid) {
    console.error("Twilio credentials not configured");
    return false;
  }

  try {
    // Use Twilio Verify API to send the code
    const url = `https://verify.twilio.com/v2/Services/${verifySid}/Verifications`;
    const credentials = Buffer.from(`${accountSid}:${authToken}`).toString(
      "base64"
    );

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: phoneNumber,
        Channel: "sms",
        CustomCode: code,
      }),
    });

    return res.ok;
  } catch {
    return false;
  }
}

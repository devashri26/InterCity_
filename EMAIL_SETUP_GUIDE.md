# 📧 Email Setup Guide - Fix "Email Not Received" Issue

## 🔍 Current Configuration
- **Email**: preetik2172@gmail.com
- **App Password**: eyamfspwylyilcwp
- **SMTP Host**: smtp.gmail.com
- **Port**: 587

## ⚠️ Common Issues & Solutions

### Issue 1: Gmail App Password Not Working

**Steps to Fix:**

1. **Verify 2-Step Verification is Enabled**
   - Go to: https://myaccount.google.com/security
   - Look for "2-Step Verification"
   - If not enabled, enable it first

2. **Generate New App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" as the app
   - Select "Other (Custom name)" as the device
   - Enter "Inter-City Courier"
   - Click "Generate"
   - Copy the 16-character password (no spaces)
   - Update `spring.mail.password` in application.properties

3. **Check Gmail Settings**
   - Go to Gmail Settings → Forwarding and POP/IMAP
   - Enable IMAP access
   - Save changes

### Issue 2: Less Secure Apps

**Solution:**
- Gmail no longer supports "Less secure apps"
- You MUST use App Passwords (see Issue 1)

### Issue 3: Firewall/Antivirus Blocking

**Solution:**
- Temporarily disable firewall/antivirus
- Try sending email again
- If it works, add exception for Java/Spring Boot

### Issue 4: Wrong Email Configuration

**Verify These Settings:**
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=preetik2172@gmail.com
spring.mail.password=YOUR_16_CHAR_APP_PASSWORD
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

## 🧪 Testing Email Configuration

### Method 1: Check Backend Console

When you click "Forgot Password", check the backend console for:

```
✓ Password reset email sent successfully to: user@example.com
```

OR

```
✗ Failed to send email: [error message]
```

### Method 2: Use the Console Link

Even if email fails, the backend prints the reset link:

```
===========================================
PASSWORD RESET LINK (Copy this to browser):
http://localhost:5173/reset-password?token=xxx&email=xxx
===========================================
```

Copy this link and use it directly!

## 🔧 Step-by-Step Fix

### Step 1: Generate Fresh App Password

1. Go to https://myaccount.google.com/apppasswords
2. Sign in with preetik2172@gmail.com
3. Click "Select app" → Choose "Mail"
4. Click "Select device" → Choose "Other (Custom name)"
5. Type "CourierApp" and click "Generate"
6. Copy the 16-character password (example: `abcd efgh ijkl mnop`)
7. Remove spaces: `abcdefghijklmnop`

### Step 2: Update Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
spring.mail.password=YOUR_NEW_16_CHAR_PASSWORD
```

### Step 3: Restart Backend

```bash
cd backend
mvn spring-boot:run
```

### Step 4: Test

1. Go to http://localhost:5173/login
2. Click "Forgot Password?"
3. Enter: preetik2172@gmail.com
4. Click "Send Reset Link"
5. Check:
   - Backend console for success/error
   - Email inbox (including spam folder)
   - Backend console for reset link

## 📱 Alternative: Use Console Link

If email still doesn't work, you can use the feature without email:

1. Click "Forgot Password"
2. Enter your email
3. Check backend console
4. Copy the reset link from console
5. Paste in browser
6. Reset your password

## 🐛 Debugging

### Enable Debug Mode

Already enabled in application.properties:
```properties
spring.mail.properties.mail.debug=true
```

This will show detailed SMTP logs in the console.

### Check Backend Logs

Look for these messages:

**Success:**
```
✓ Password reset email sent successfully to: preetik2172@gmail.com
```

**Failure:**
```
✗ Failed to send email to preetik2172@gmail.com: [error details]
```

### Common Error Messages

1. **"Authentication failed"**
   - Wrong app password
   - 2-Step Verification not enabled
   - Solution: Generate new app password

2. **"Connection timeout"**
   - Firewall blocking port 587
   - Network issue
   - Solution: Check firewall settings

3. **"Invalid credentials"**
   - Wrong email or password
   - Solution: Verify credentials

4. **"Could not connect to SMTP host"**
   - Network issue
   - Wrong SMTP server
   - Solution: Check internet connection

## ✅ Verification Checklist

- [ ] 2-Step Verification enabled on Gmail
- [ ] App Password generated (not regular password)
- [ ] App Password copied correctly (no spaces)
- [ ] IMAP enabled in Gmail settings
- [ ] Backend restarted after config change
- [ ] Firewall not blocking port 587
- [ ] Internet connection working
- [ ] Checked spam folder

## 🎯 Quick Test

Run this in your backend console to test email:

```java
// Add this to AuthController temporarily
@GetMapping("/test-email")
public String testEmail() {
    try {
        emailService.sendPasswordResetEmail(
            "preetik2172@gmail.com",
            "TEST-TOKEN",
            "http://localhost:5173/reset-password?token=test"
        );
        return "Email sent! Check inbox.";
    } catch (Exception e) {
        return "Failed: " + e.getMessage();
    }
}
```

Then visit: http://localhost:8080/api/auth/test-email

## 📞 Still Not Working?

### Option 1: Use Console Link
The feature works even without email. Just copy the link from the console.

### Option 2: Try Different Email Service
Consider using:
- SendGrid (free tier)
- Mailgun (free tier)
- AWS SES (free tier)

### Option 3: Use Local SMTP Server
For development, use MailHog or similar tools.

## 💡 Pro Tips

1. **Always check spam folder** - Gmail might mark it as spam
2. **Use App Password, not regular password** - This is critical
3. **Check backend console first** - It shows the actual error
4. **Test with your own email** - Send to preetik2172@gmail.com first
5. **Restart backend after config changes** - Required for changes to take effect

## 🎉 Success Indicators

You'll know it's working when:
1. Backend console shows: `✓ Password reset email sent successfully`
2. Email appears in inbox (or spam)
3. No errors in backend logs
4. Reset link works when clicked

---

**Current Status**: Email configuration is set up. If not receiving emails, follow Step 1-4 above to generate a fresh App Password.

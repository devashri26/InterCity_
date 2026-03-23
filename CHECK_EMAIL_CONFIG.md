# 🔍 Email Configuration Diagnostic

## Current Issue: Not Receiving Forgot Password Email

### Step 1: Check Backend Console

When you click "Forgot Password", look at your backend console (where `mvn spring-boot:run` is running).

You should see output like this:

```
========================================
📧 Attempting to send email...
To: kolipreeti2725@gmail.com
From: preetik2172@gmail.com
Reset Link: http://localhost:5173/reset-password?token=xxx&email=xxx
========================================
📤 Sending email via SMTP...
```

**If you see SUCCESS:**
```
✅ SUCCESS! Email sent to: kolipreeti2725@gmail.com
```
→ Email was sent! Check spam folder.

**If you see FAILURE:**
```
❌ FAILED to send email!
Error: [error message]
```
→ There's a configuration issue. Read the error message.

### Step 2: Common Error Messages & Solutions

#### Error: "Authentication failed"
**Problem:** Wrong Gmail App Password or 2-Step Verification not enabled

**Solution:**
1. Go to https://myaccount.google.com/security
2. Enable "2-Step Verification" if not already enabled
3. Go to https://myaccount.google.com/apppasswords
4. Generate NEW App Password:
   - App: Mail
   - Device: Other (Custom name) → "CourierApp"
5. Copy the 16-character password (example: `abcd efgh ijkl mnop`)
6. Remove ALL spaces: `abcdefghijklmnop`
7. Update in `application.properties`:
   ```properties
   spring.mail.password=abcdefghijklmnop
   ```
8. Restart backend

#### Error: "Connection timeout" or "Could not connect"
**Problem:** Firewall or network blocking SMTP

**Solution:**
1. Temporarily disable firewall/antivirus
2. Check if port 587 is open
3. Try from different network

#### Error: "Invalid credentials"
**Problem:** Wrong email or password

**Solution:**
1. Verify email is exactly: `preetik2172@gmail.com`
2. Verify password has no spaces or extra characters
3. Generate fresh App Password

### Step 3: Use the Console Link (Workaround)

Even if email fails, you'll see this in the console:

```
⚠️  EMAIL FAILED - USE THIS LINK INSTEAD:
==========================================
http://localhost:5173/reset-password?token=abc123&email=user@example.com
==========================================
```

**Copy that link and paste it in your browser!** This will work even without email.

### Step 4: Test Email Directly

Visit this URL in your browser while backend is running:
```
http://localhost:8080/api/auth/test-email
```

This sends a test email. Check:
1. Backend console for success/error
2. Email inbox
3. Spam folder

### Step 5: Verify Gmail Settings

1. **Check IMAP is enabled:**
   - Go to Gmail → Settings → Forwarding and POP/IMAP
   - Enable IMAP
   - Save changes

2. **Check App Password is correct:**
   - It should be 16 characters
   - No spaces
   - All lowercase letters

3. **Check 2-Step Verification:**
   - Must be enabled
   - Without this, App Passwords don't work

### Step 6: Current Configuration Check

Your current config in `application.properties`:
```properties
spring.mail.username=preetik2172@gmail.com
spring.mail.password=eyamfspwylyilcwp
```

**Verify:**
- [ ] Email is correct: `preetik2172@gmail.com`
- [ ] Password is 16 characters: `eyamfspwylyilcwp` (16 chars ✓)
- [ ] No spaces in password
- [ ] 2-Step Verification enabled
- [ ] App Password generated recently

### Step 7: Generate Fresh App Password NOW

**Do this right now:**

1. Open: https://myaccount.google.com/apppasswords
2. Sign in with `preetik2172@gmail.com`
3. Click "Select app" → Mail
4. Click "Select device" → Other (Custom name)
5. Type: "CourierApp2024"
6. Click "Generate"
7. You'll see something like: `abcd efgh ijkl mnop`
8. Copy it and remove spaces: `abcdefghijklmnop`
9. Update `application.properties`:
   ```properties
   spring.mail.password=abcdefghijklmnop
   ```
10. Save file
11. Stop backend (Ctrl+C)
12. Start backend: `mvn spring-boot:run`
13. Try forgot password again

### Step 8: Check Spam Folder

Gmail might mark the email as spam. Check:
1. Gmail Spam folder
2. All Mail folder
3. Search for "Inter-City Courier"

### Step 9: Alternative - Use Console Link

**This ALWAYS works:**

1. Click "Forgot Password" in the app
2. Enter your email
3. Look at backend console
4. Find the reset link:
   ```
   ==========================================
   http://localhost:5173/reset-password?token=xxx&email=xxx
   ==========================================
   ```
5. Copy and paste in browser
6. Reset your password

### Step 10: Still Not Working?

**Try these:**

1. **Use different email service temporarily:**
   - Mailtrap (for testing)
   - SendGrid (free tier)
   - Mailgun (free tier)

2. **Check Gmail account:**
   - Sign out and sign in
   - Verify account is active
   - Check for any security alerts

3. **Network issues:**
   - Try from different network
   - Check if ISP blocks SMTP
   - Try using VPN

## 🎯 Quick Action Plan

**Do this NOW (5 minutes):**

1. ✅ Generate fresh App Password
2. ✅ Update application.properties
3. ✅ Restart backend
4. ✅ Try forgot password
5. ✅ Check backend console
6. ✅ If fails, use console link

## 📞 Need Help?

**Check these in order:**

1. Backend console output (most important!)
2. Spam folder
3. Gmail settings (IMAP, 2-Step)
4. App Password is fresh and correct
5. No firewall blocking

## ✅ Success Checklist

Email is working when you see:

- [ ] Backend shows: `✅ SUCCESS! Email sent`
- [ ] No errors in console
- [ ] Email in inbox (or spam)
- [ ] Reset link works

---

**Remember:** Even if email doesn't work, you can ALWAYS use the console link to reset password!

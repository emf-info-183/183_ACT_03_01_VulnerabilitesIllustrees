# Quick Start Guide

## Installation

1. **Clone the repository**:
```bash
git clone https://github.com/emf-info-183/183_ACT_05_VulnerabilitesIllustrees.git
cd 183_ACT_05_VulnerabilitesIllustrees
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start the application**:
```bash
npm start
```

4. **Open your browser**:
Navigate to `http://localhost:3000`

## First Steps

### 1. Explore the Application

- Browse the home page to understand the application's purpose
- View the products catalog
- Check out the login page

### 2. Test Default Credentials

Try logging in with:
- **Admin**: `admin` / `admin123`
- **User**: `user` / `user123`

### 3. Try the SQL Injection

On the products page, enter in the search box:
```
' OR '1'='1
```

This will return all products, demonstrating SQL injection.

### 4. Test Login SQL Injection

On the login page, try:
- Username: `admin' OR '1'='1`
- Password: `anything`

Or:
- Username: `admin' --`
- Password: `anything`

### 5. Test XSS Vulnerability

1. Login with any account
2. Navigate to a product detail page
3. Add a review with this comment:
```html
<script>alert('XSS')</script>
```
4. Reload the page to see the alert

### 6. Test IDOR Vulnerability

1. Login and create an order
2. Note the order ID in the URL (e.g., `/order/1`)
3. Try changing the ID to view other users' orders

### 7. Explore the Admin Panel

Login as admin and visit `/admin` to see:
- All orders from all users
- All user accounts with passwords in plaintext

## Learning Path

### Beginner
1. Start with the README.md to understand the vulnerabilities
2. Use the default credentials to explore
3. Try the SQL injection examples provided
4. Test the XSS vulnerability with simple scripts

### Intermediate
1. Read the EXPLOITATION_GUIDE.md for detailed examples
2. Try to exploit each vulnerability manually
3. Use browser DevTools to inspect cookies and requests
4. Experiment with different payloads

### Advanced
1. Read the SECURITY_ANALYSIS.md
2. Try to automate exploits with scripts
3. Use security tools like Burp Suite or OWASP ZAP
4. Attempt to exploit vulnerabilities in creative ways
5. Practice fixing the vulnerabilities

## Common Issues

### Port Already in Use

If port 3000 is already in use:
```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

Or modify `server.js` to use a different port:
```javascript
const PORT = 3001; // Change to any available port
```

### Database Issues

If you encounter database errors:
```bash
# Remove the database file and restart
rm food_ordering.db
npm start
```

The database will be recreated automatically.

### Module Not Found

If you get module errors:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Security Tools to Try

### Browser DevTools (Built-in)
- **Console**: Test XSS payloads
- **Network**: Inspect requests/responses
- **Application**: View cookies and session storage

### Burp Suite Community
- Intercept and modify HTTP requests
- Test for SQL injection automatically
- Scan for vulnerabilities

### OWASP ZAP
- Automated vulnerability scanning
- Manual testing support
- Spider to discover endpoints

### SQLMap
```bash
# Test SQL injection in search
sqlmap -u "http://localhost:3000/search?q=test" --dbs

# Test SQL injection in login
sqlmap -u "http://localhost:3000/login" --data="username=admin&password=test" --dbs
```

### cURL Examples

Test SQL injection:
```bash
curl "http://localhost:3000/search?q=%27%20OR%20%271%27=%271"
```

Test login:
```bash
curl -X POST http://localhost:3000/login \
  -d "username=admin' OR '1'='1&password=test" \
  -L -c cookies.txt
```

## Next Steps

1. **Understand**: Read all documentation carefully
2. **Experiment**: Try all the exploits manually
3. **Learn**: Understand why each vulnerability is dangerous
4. **Practice**: Try to fix the vulnerabilities
5. **Verify**: Test that your fixes work correctly

## Resources

- [README.md](README.md) - Complete documentation
- [EXPLOITATION_GUIDE.md](EXPLOITATION_GUIDE.md) - Detailed exploitation examples
- [SECURITY_ANALYSIS.md](SECURITY_ANALYSIS.md) - Security findings and remediation
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [PortSwigger Academy](https://portswigger.net/web-security)

## ⚠️ Important Reminders

- This is an **EDUCATIONAL** application only
- Contains **INTENTIONAL** security vulnerabilities
- **DO NOT** deploy to production
- **DO NOT** use as a template for real applications
- Use **ONLY** in isolated environments
- **NEVER** test on real systems without permission

## Support

For questions or issues with the educational material:
1. Review the documentation thoroughly
2. Check the exploitation guide for examples
3. Consult the security analysis for detailed explanations

Happy learning! 🎓🔒

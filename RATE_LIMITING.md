# Rate Limiting Implementation Guide

## Overview
Rate limiting has been implemented using `express-rate-limit` to protect your API from abuse and brute force attacks.

## Configuration

All rate limiting settings are defined in [src/config/rateLimit.js](src/config/rateLimit.js).

### 1. **Global Limiter** - Applied to all requests
- **Window**: 15 minutes
- **Limit**: 100 requests per IP/User
- **Purpose**: General API protection
- **Applied in**: [src/app.js](src/app.js)

### 2. **Auth Limiter** - Strict limits for authentication endpoints
- **Window**: 15 minutes
- **Limit**: 5 requests per IP
- **Purpose**: Prevent brute force attacks on login/register
- **Applied in**: [src/routes/auth.routes.js](src/routes/auth.routes.js)
  - `/api/auth/login`
  - `/api/auth/register`

### 3. **Sensitive Operation Limiter** - For create/update/delete operations
- **Window**: 15 minutes
- **Limit**: 30 requests per User ID (or IP if not authenticated)
- **Purpose**: Prevent abuse of data modification endpoints
- **Applied in**:
  - [src/routes/product.routes.js](src/routes/product.routes.js) - POST, PUT, DELETE
  - [src/routes/cart.routes.js](src/routes/cart.routes.js) - POST, PUT, DELETE
  - [src/routes/order.routes.js](src/routes/order.routes.js) - POST, PATCH

### 4. **Upload Limiter** - Strict limits for file uploads
- **Window**: 1 hour
- **Limit**: 10 uploads per User ID (or IP if not authenticated)
- **Purpose**: Prevent storage abuse
- **Applied in**: [src/routes/upload.routes.js](src/routes/upload.routes.js)
  - `/api/upload/images`

## Response Format

When a rate limit is exceeded, the API returns a 429 (Too Many Requests) response:

```json
{
  "success": false,
  "message": "Too many requests, please try again later."
}
```

## Key Features

✅ **IP-based and User-based Tracking** - Uses User ID when authenticated, falls back to IP address
✅ **Customizable Messages** - Different messages for different rate limit scenarios
✅ **Logging** - Rate limit violations are logged for monitoring
✅ **Standard Headers** - Returns `RateLimit-*` headers with remaining quota info
✅ **Skip Logic** - Health check endpoints can be excluded from rate limiting

## How It Works

1. Each IP address (or authenticated user) is tracked
2. When requests exceed the limit within the time window, subsequent requests are rejected
3. After the time window expires, the counter resets
4. For authenticated users, rate limits are based on User ID for better accuracy

## Example Headers

When near the limit, responses include:
```
RateLimit-Limit: 100
RateLimit-Remaining: 5
RateLimit-Reset: 1720608900
```

## Customization

To adjust rate limits, edit [src/config/rateLimit.js](src/config/rateLimit.js):

```javascript
// Example: Change global limit to 200 requests per 15 minutes
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200, // ← Change this value
  // ... rest of config
});
```

## Testing Rate Limits

You can test rate limiting with curl:

```bash
# Send multiple requests to trigger limit
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"test"}'
done

# After 5th request for auth endpoints, you should get 429 response
```

## Monitoring

Rate limit violations are logged with:
- IP address
- User ID (if authenticated)
- Route/Path
- Timestamp

Check your logs in [src/logs/](src/logs/) for rate limit events.

## Security Best Practices

1. **Different limits for different operations** - More restrictive for auth and uploads
2. **User-based tracking** - Better than IP-only for behind proxies
3. **Logging** - Monitor for suspicious patterns
4. **Gradual backoff** - Consider implementing exponential backoff on client side
5. **CORS** - Already configured to work with rate limiting

## Environment Variables (Optional)

You can add to `.env` for production customization:
```
RATE_LIMIT_GLOBAL_MAX=100
RATE_LIMIT_AUTH_MAX=5
RATE_LIMIT_SENSITIVE_MAX=30
RATE_LIMIT_UPLOAD_MAX=10
```

Then update [src/config/rateLimit.js](src/config/rateLimit.js) to use these values.

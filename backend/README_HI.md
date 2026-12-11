# Better Result Home Tuition — Backend

यह backend project Node.js + Express + MySQL 8 पर आधारित है। इसमें public forms, teacher applications, Razorpay payment verification और admin APIs शामिल हैं।

## पहले सुरक्षा
- अपने पुराने `backend` folder का backup बना लें।
- अपना मौजूदा `.env` सुरक्षित रखें; ZIP की `.env.example` को `.env` नाम देकर पुराने secrets overwrite न करें।
- यह package database को DROP या RESET नहीं करता। `db:init` केवल `CREATE TABLE IF NOT EXISTS` चलाता है।

## Install (Windows CMD)
```bat
cd /d E:\Project\better-result-home-tuition\backend
npm install
```
अपनी `.env` file में MySQL settings भरें। Database name `better_result_home_tuition` रखें। `JWT_SECRET` कम से कम 32 characters का random secret होना चाहिए।

अगर database अभी खाली है और पहले से create नहीं है, MySQL में सिर्फ एक बार यह चलाएँ:
```sql
CREATE DATABASE better_result_home_tuition CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
अगर database पहले से मौजूद है तो यह command दोबारा जरूरी नहीं। फिर:
```bat
npm run db:init
npm run admin:create
npm run dev
```
Health: `http://localhost:5000/api/health`

## API
- `POST /api/contact-inquiries` — JSON: `name,email,phone,enquiry,message`
- `POST /api/tutor-requests` — Find a Tutor का पूरा JSON payload
- `POST /api/free-demo` — Free Demo का पूरा JSON payload
- `POST /api/teacher-applications` — multipart: `application` JSON string, optional `resume`, `photo`, up to 5 `certificates`
- `POST /api/teacher-applications/:applicationId/payment/order` — JSON `{ "accessToken": "..." }`
- `POST /api/teacher-applications/:applicationId/payment/verify` — JSON `{ "accessToken", "razorpay_order_id", "razorpay_payment_id", "razorpay_signature" }`
- Admin login: `POST /api/admin/auth/login`; session: `GET /api/admin/auth/me`; logout: `POST /api/admin/auth/logout`
- Dashboard: `GET /api/admin/dashboard`
- Lists: `/api/admin/inquiries`, `/api/admin/tutor-requests`, `/api/admin/free-demo`, `/api/admin/teacher-applications`, `/api/admin/payments`
- Status: `PATCH /api/admin/:resource/:id/status` with `{ "status": "contacted" }`

## Razorpay
`.env` में Razorpay TEST keys लगाकर पहले test करें। Server fee default ₹500 (50000 paise) है। Secret key frontend में कभी न डालें। Webhook URL `/api/webhooks/razorpay` है; webhook secret optional है लेकिन webhook इस्तेमाल करते समय configure करें।

## Frontend proxy
तुम्हारा existing frontend `/api/...` same-origin paths call करता है। Next.js में rewrite/proxy configure करना होगा ताकि `/api/:path*` backend `http://localhost:5000/api/:path*` पर जाए। Frontend files अभी इस package में बदली नहीं गई हैं।

## Storage / Production
Teacher documents local `uploads/` में private रखे जाते हैं; public static route expose नहीं है। Production में persistent private object storage, HTTPS, `COOKIE_SECURE=true`, strong secrets, DB backups और monitoring configure करें।

## Known integration boundary
Find-a-Tutor और Free-Demo payloads JSON रूप में पूरा सुरक्षित رکھے جاتے ہیں ताकि frontend के अतिरिक्त fields discard न हों। Contact fields explicitly validate होते हैं। Production deployment से पहले local end-to-end tests, Razorpay test payment, upload checks और admin access checks जरूर करें।

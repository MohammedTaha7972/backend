copy .env.example → .env and fill values (Mongo URI, JWT secret, Razorpay keys, WEBHOOK_SECRET)

install:

cd ExpertAdvice-main/backend
npm install


run (dev):

npm run dev


Test endpoints:

POST /api/auth/register — body: { name, email, password, role }

POST /api/auth/login — body: { email, password }

POST /api/bookings/create — auth header Bearer <token>, body: { advisorId, startTime, duration, amount }
This will create booking + razorpay order; frontend must open Razorpay Checkout with returned order.id.

Razorpay webhook: configure your webhook URL in Razorpay dashboard to https://<your-domain>/api/payment/webhook and set the webhook secret; the route verifies signature and marks booking as confirmed.
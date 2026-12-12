
import { Router } from 'express';
import { query } from '../config/db.js';
import { decodeToken } from '../utils/tokens.js';
import { asyncHandler, HttpError } from '../utils/http.js';

export const paymentRoutes = Router();

async function application(req) {
  let d;

  try {
    d = decodeToken(req.body?.accessToken);
  } catch {
    throw new HttpError(
      401,
      'Invalid or expired payment access token.'
    );
  }

  if (
    d.kind !== 'teacher-payment' ||
    !/^\d{1,20}$/.test(String(d.sub))
  ) {
    throw new HttpError(401, 'Invalid payment token.');
  }

  const [a] = await query(
    'SELECT CAST(id AS CHAR) id,reference_code,payment_status,registration_fee_paise FROM teacher_applications WHERE id=? AND deleted_at IS NULL',
    [String(d.sub)]
  );

  if (!a || ![a.id, a.reference_code].includes(req.params.applicationId)) {
    throw new HttpError(404, 'Application not found.');
  }

  if (
    !Number.isSafeInteger(a.registration_fee_paise) ||
    a.registration_fee_paise < 100 ||
    a.registration_fee_paise > 100000000
  ) {
    throw new HttpError(409, 'Invalid application fee.');
  }

  return a;
}

const base = '/teacher-applications/:applicationId/payment';

paymentRoutes.use(base, (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

paymentRoutes.post(
  base + '/status',
  asyncHandler(async (req, res) => {
    const a = await application(req);

    const [legacy] = await query(
      "SELECT COUNT(*) total FROM payments WHERE application_id=? AND status='created' AND payment_method IS NULL",
      [a.id]
    );

    let emailStatus = 'disabled';

    if (process.env.MAIL_ENABLED === 'true') {
      const [email] = await query(
        "SELECT status FROM teacher_email_queue WHERE application_id=? AND event_type='payment'",
        [a.id]
      );

      emailStatus = email?.status || 'unavailable';
    }

    res.json({
      success: true,
      emailStatus,
      paymentStatus: a.payment_status,
      registrationFeePaise: a.registration_fee_paise,
      currency: 'INR',
      legacyReview: Number(legacy.total) > 0,
    });
  })
);

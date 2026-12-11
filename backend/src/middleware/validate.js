import { HttpError } from "../utils/http.js";
export const validateBody = schema => (req,res,next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return next(new HttpError(400, "Please check the submitted fields.", parsed.error.issues.map(x => ({ field: x.path.join("."), message: x.message }))));
  req.body = parsed.data; next();
};

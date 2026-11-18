import { badRequest } from '../utils/httpError.js';

// Validasi req.body / req.query / req.params dengan Zod; hasil parse menggantikan input mentah
export const validate = (schemas) => (req, _res, next) => {
  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return next(badRequest(details[0]?.message ?? 'Input tidak valid', details));
    }
    // req.query di Express 5 read-only; simpan di req.valid juga
    req.valid = { ...(req.valid ?? {}), [key]: result.data };
    if (key !== 'query') req[key] = result.data;
  }
  next();
};

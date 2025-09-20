export const validate = (schema) => (req, res, next) => {
  try {
    // we validate body; could extend for params/query
    schema.parse(req.body);
    return next();
  } catch (err) {
    return res.status(400).json({ success: false, error: err.errors ?? err.message });
  }
};

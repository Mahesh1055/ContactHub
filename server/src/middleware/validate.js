export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body ?? {},
      params: req.params ?? {},
      query: req.query ?? {},
    });

    if (!result.success) {
      return next(
        Object.assign(new Error(result.error.issues.map((issue) => issue.message).join(' ')), {
          status: 400,
        }),
      );
    }

    req.validated = result.data;
    return next();
  };
}

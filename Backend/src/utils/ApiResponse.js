class ApiResponse {
  static success(res, message = 'Success', data = {}, meta = {}, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta,
    });
  }

  static error(res, message = 'Error', errors = [], statusCode = 400) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  }
}

module.exports = ApiResponse;

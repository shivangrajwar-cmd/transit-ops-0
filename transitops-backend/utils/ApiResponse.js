// ══════════════════════════════════════════════════════════════
// TransitOps – Standardised API Response Wrapper
// ══════════════════════════════════════════════════════════════

class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }

  static success(res, data, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json(new ApiResponse(statusCode, data, message));
  }

  static created(res, data, message = 'Created successfully') {
    return res.status(201).json(new ApiResponse(201, data, message));
  }

  static noContent(res) {
    return res.status(204).send();
  }

  static paginated(res, { docs, total, page, limit, pages }) {
    return res.status(200).json({
      success: true,
      message: 'Success',
      data: docs,
      pagination: { total, page, limit, pages, hasNext: page < pages, hasPrev: page > 1 },
    });
  }
}

module.exports = ApiResponse;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.AppError = void 0;
const zod_1 = require("zod");
class AppError extends Error {
    constructor(statusCode, message, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
    }
}
exports.AppError = AppError;
const errorHandler = (error, _request, response, _next) => {
    const prismaCode = error.name === "PrismaClientKnownRequestError" &&
        "code" in error &&
        typeof error.code === "string"
        ? error.code
        : null;
    if (error instanceof zod_1.ZodError) {
        response.status(400).json({
            error: "Validation failed",
            details: error.issues.map((issue) => ({
                field: issue.path.join(".") || "body",
                message: issue.message
            }))
        });
        return;
    }
    if (error instanceof AppError) {
        response.status(error.statusCode).json({
            error: error.message,
            details: error.details ?? []
        });
        return;
    }
    if (prismaCode === "P2002") {
        response.status(409).json({
            error: "Validation failed",
            details: [
                {
                    field: "unique",
                    message: "Unique constraint failed"
                }
            ]
        });
        return;
    }
    if (prismaCode === "P2003") {
        response.status(400).json({
            error: "Validation failed",
            details: [
                {
                    field: "relation",
                    message: "Related entity does not exist"
                }
            ]
        });
        return;
    }
    if (prismaCode === "P2025") {
        response.status(404).json({
            error: "Resource not found",
            details: []
        });
        return;
    }
    response.status(500).json({
        error: "Internal server error",
        details: []
    });
};
exports.errorHandler = errorHandler;

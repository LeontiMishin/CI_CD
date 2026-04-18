"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./config/swagger");
const book_routes_1 = require("./express/routes/book-routes");
const error_handler_1 = require("./middleware/error-handler");
const not_found_1 = require("./middleware/not-found");
exports.app = (0, express_1.default)();
exports.app.use(express_1.default.json());
exports.app.get("/", (_request, response) => {
    response.status(200).json({
        data: {
            name: "REST API and Books",
            status: "ok",
            docs: "/api-docs",
            health: "/health",
            books: "/api/v1/books"
        }
    });
});
exports.app.get("/health", (_request, response) => {
    response.status(200).json({
        data: {
            status: "ok"
        }
    });
});
exports.app.use("/api-docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
exports.app.use("/api/v1", book_routes_1.bookRoutes);
exports.app.use(not_found_1.notFoundHandler);
exports.app.use(error_handler_1.errorHandler);

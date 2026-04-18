"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReviewHandler = exports.updateReviewHandler = exports.getReviewByIdHandler = exports.getAverageRatingHandler = exports.getBookReviewsHandler = exports.createReviewHandler = exports.deleteBookHandler = exports.updateBookHandler = exports.getBookByIdHandler = exports.listBooksHandler = exports.createBookHandler = void 0;
const book_service_1 = require("../services/book-service");
const book_schemas_1 = require("../validators/book-schemas");
const review_schemas_1 = require("../validators/review-schemas");
const createBookHandler = async (request, response, next) => {
    try {
        const body = book_schemas_1.createBookSchema.parse(request.body);
        const book = await (0, book_service_1.createBook)(body);
        response.status(201).json({ data: book });
    }
    catch (error) {
        next(error);
    }
};
exports.createBookHandler = createBookHandler;
const listBooksHandler = async (request, response, next) => {
    try {
        const query = book_schemas_1.listBooksQuerySchema.parse(request.query);
        const result = await (0, book_service_1.listBooks)(query);
        response.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
};
exports.listBooksHandler = listBooksHandler;
const getBookByIdHandler = async (request, response, next) => {
    try {
        const params = book_schemas_1.paramsWithIdSchema.parse(request.params);
        const book = await (0, book_service_1.getBookById)(params.id);
        response.status(200).json({ data: book });
    }
    catch (error) {
        next(error);
    }
};
exports.getBookByIdHandler = getBookByIdHandler;
const updateBookHandler = async (request, response, next) => {
    try {
        const params = book_schemas_1.paramsWithIdSchema.parse(request.params);
        const body = book_schemas_1.updateBookSchema.parse(request.body);
        const book = await (0, book_service_1.updateBook)(params.id, body);
        response.status(200).json({ data: book });
    }
    catch (error) {
        next(error);
    }
};
exports.updateBookHandler = updateBookHandler;
const deleteBookHandler = async (request, response, next) => {
    try {
        const params = book_schemas_1.paramsWithIdSchema.parse(request.params);
        await (0, book_service_1.deleteBook)(params.id);
        response.status(200).json({
            data: {
                message: "Book deleted successfully"
            }
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteBookHandler = deleteBookHandler;
const createReviewHandler = async (request, response, next) => {
    try {
        const params = book_schemas_1.paramsWithBookIdSchema.parse(request.params);
        const body = review_schemas_1.createReviewSchema.parse(request.body);
        const review = await (0, book_service_1.createReview)(params.bookId, body);
        response.status(201).json({ data: review });
    }
    catch (error) {
        next(error);
    }
};
exports.createReviewHandler = createReviewHandler;
const getBookReviewsHandler = async (request, response, next) => {
    try {
        const params = book_schemas_1.paramsWithBookIdSchema.parse(request.params);
        const query = review_schemas_1.reviewListQuerySchema.parse(request.query);
        const bookReviews = await (0, book_service_1.getBookReviews)(params.bookId, query);
        response.status(200).json({ data: bookReviews });
    }
    catch (error) {
        next(error);
    }
};
exports.getBookReviewsHandler = getBookReviewsHandler;
const getAverageRatingHandler = async (request, response, next) => {
    try {
        const params = book_schemas_1.paramsWithIdSchema.parse(request.params);
        const averageRating = await (0, book_service_1.getAverageRating)(params.id);
        response.status(200).json({ data: averageRating });
    }
    catch (error) {
        next(error);
    }
};
exports.getAverageRatingHandler = getAverageRatingHandler;
const getReviewByIdHandler = async (request, response, next) => {
    try {
        const params = review_schemas_1.reviewParamsSchema.parse(request.params);
        const review = await (0, book_service_1.getReviewById)(params.id);
        response.status(200).json({ data: review });
    }
    catch (error) {
        next(error);
    }
};
exports.getReviewByIdHandler = getReviewByIdHandler;
const updateReviewHandler = async (request, response, next) => {
    try {
        const params = review_schemas_1.reviewParamsSchema.parse(request.params);
        const body = review_schemas_1.updateReviewSchema.parse(request.body);
        const review = await (0, book_service_1.updateReview)(params.id, body);
        response.status(200).json({ data: review });
    }
    catch (error) {
        next(error);
    }
};
exports.updateReviewHandler = updateReviewHandler;
const deleteReviewHandler = async (request, response, next) => {
    try {
        const params = review_schemas_1.reviewParamsSchema.parse(request.params);
        await (0, book_service_1.deleteReview)(params.id);
        response.status(200).json({
            data: {
                message: "Review deleted successfully"
            }
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteReviewHandler = deleteReviewHandler;

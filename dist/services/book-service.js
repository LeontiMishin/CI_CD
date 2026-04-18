"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReview = exports.updateReview = exports.getReviewById = exports.getAverageRating = exports.getBookReviews = exports.createReview = exports.deleteBook = exports.updateBook = exports.createBook = exports.getBookById = exports.listBooks = void 0;
const data_source_1 = require("../config/data-source");
const service = data_source_1.dataSourceMode === "postgres"
    ? require("./book-service.prisma")
    : require("./book-service.mock");
const listBooks = (query) => service.listBooks(query);
exports.listBooks = listBooks;
const getBookById = (id) => service.getBookById(id);
exports.getBookById = getBookById;
const createBook = (input) => service.createBook(input);
exports.createBook = createBook;
const updateBook = (id, input) => service.updateBook(id, input);
exports.updateBook = updateBook;
const deleteBook = (id) => service.deleteBook(id);
exports.deleteBook = deleteBook;
const createReview = (bookId, input) => service.createReview(bookId, input);
exports.createReview = createReview;
const getBookReviews = (bookId, query) => service.getBookReviews(bookId, query);
exports.getBookReviews = getBookReviews;
const getAverageRating = (bookId) => service.getAverageRating(bookId);
exports.getAverageRating = getAverageRating;
const getReviewById = (id) => service.getReviewById(id);
exports.getReviewById = getReviewById;
const updateReview = (id, input) => service.updateReview(id, input);
exports.updateReview = updateReview;
const deleteReview = (id) => service.deleteReview(id);
exports.deleteReview = deleteReview;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paramsWithIdSchema = exports.paramsWithBookIdSchema = exports.listBooksQuerySchema = exports.updateBookSchema = exports.createBookSchema = void 0;
const zod_1 = require("zod");
exports.createBookSchema = zod_1.z.object({
    title: zod_1.z.string().trim().min(1).max(150),
    isbn: zod_1.z.string().trim().regex(/^(97(8|9))?\d{9}(\d|X)$/, "Invalid ISBN format"),
    publishedYear: zod_1.z.number().int().min(1000).max(new Date().getFullYear()),
    pageCount: zod_1.z.number().int().positive().max(10000),
    language: zod_1.z.string().trim().min(2).max(50),
    description: zod_1.z.string().trim().min(10).max(500),
    coverImage: zod_1.z.string().trim().url().optional(),
    authorId: zod_1.z.number().int().positive(),
    publisherId: zod_1.z.number().int().positive(),
    genres: zod_1.z.array(zod_1.z.number().int().positive()).min(1)
});
exports.updateBookSchema = exports.createBookSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided"
});
exports.listBooksQuerySchema = zod_1.z.object({
    title: zod_1.z.string().trim().min(1).optional(),
    author: zod_1.z.string().trim().min(1).optional(),
    publisher: zod_1.z.string().trim().min(1).optional(),
    language: zod_1.z.string().trim().min(1).optional(),
    genre: zod_1.z.string().trim().min(1).optional(),
    year: zod_1.z.coerce.number().int().min(1000).max(new Date().getFullYear()).optional(),
    sortBy: zod_1.z.enum(["title", "publishedYear"]).optional().default("title"),
    sortOrder: zod_1.z.enum(["asc", "desc"]).optional().default("asc"),
    order: zod_1.z.enum(["asc", "desc"]).optional(),
    page: zod_1.z.coerce.number().int().positive().optional().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).optional().default(10)
});
exports.paramsWithBookIdSchema = zod_1.z.object({
    bookId: zod_1.z.coerce.number().int().positive()
});
exports.paramsWithIdSchema = zod_1.z.object({
    id: zod_1.z.coerce.number().int().positive()
});

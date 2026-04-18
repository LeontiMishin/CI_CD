"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewListQuerySchema = exports.reviewParamsSchema = exports.updateReviewSchema = exports.createReviewSchema = void 0;
const zod_1 = require("zod");
const ratingSchema = zod_1.z.union([
    zod_1.z.literal(1),
    zod_1.z.literal(2),
    zod_1.z.literal(3),
    zod_1.z.literal(4),
    zod_1.z.literal(5)
]);
const queryRatingSchema = zod_1.z
    .coerce
    .number()
    .int()
    .min(1)
    .max(5)
    .transform((value) => value);
exports.createReviewSchema = zod_1.z.object({
    userName: zod_1.z.string().trim().min(2).max(100),
    rating: ratingSchema,
    comment: zod_1.z.string().trim().min(3).max(500)
});
exports.updateReviewSchema = exports.createReviewSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided"
});
exports.reviewParamsSchema = zod_1.z.object({
    id: zod_1.z.coerce.number().int().positive()
});
exports.reviewListQuerySchema = zod_1.z.object({
    rating: queryRatingSchema.optional(),
    sortBy: zod_1.z.enum(["createdAt"]).optional().default("createdAt"),
    order: zod_1.z.enum(["asc", "desc"]).optional().default("desc")
});

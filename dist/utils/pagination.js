"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPaginatedResponse = void 0;
const createPaginatedResponse = (items, page, limit, totalItems) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const pagination = {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
    };
    return {
        data: items,
        pagination
    };
};
exports.createPaginatedResponse = createPaginatedResponse;

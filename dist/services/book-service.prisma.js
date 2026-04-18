"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReview = exports.updateReview = exports.getReviewById = exports.getAverageRating = exports.getBookReviews = exports.createReview = exports.deleteBook = exports.updateBook = exports.createBook = exports.getBookById = exports.listBooks = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../lib/prisma");
const error_handler_1 = require("../middleware/error-handler");
const pagination_1 = require("../utils/pagination");
const bookInclude = {
    author: true,
    publisher: true,
    genres: true,
    reviews: {
        where: {
            deletedAt: null
        }
    }
};
const mapReview = (review) => ({
    id: review.id,
    bookId: review.bookId,
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt
});
const mapBook = (book) => ({
    id: book.id,
    title: book.title,
    isbn: book.isbn,
    publishedYear: book.publishedYear,
    pageCount: book.pageCount,
    language: book.language,
    description: book.description,
    coverImage: book.coverImage ?? undefined,
    authorId: book.authorId,
    publisherId: book.publisherId,
    genres: book.genres.map((genre) => genre.id),
    createdAt: book.createdAt,
    updatedAt: book.updatedAt,
    author: {
        ...book.author,
        biography: book.author.biography ?? undefined
    },
    publisher: {
        ...book.publisher,
        website: book.publisher.website ?? undefined
    },
    genreDetails: book.genres,
    reviews: book.reviews.map((review) => mapReview(review))
});
const assertRelationsExist = async (authorId, publisherId, genreIds) => {
    const [authorCount, publisherCount, genreCount] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.author.count({ where: { id: authorId } }),
        prisma_1.prisma.publisher.count({ where: { id: publisherId } }),
        prisma_1.prisma.genre.count({ where: { id: { in: genreIds } } })
    ]);
    if (authorCount === 0) {
        throw new error_handler_1.AppError(400, "Validation failed", [
            { field: "authorId", message: "Author does not exist" }
        ]);
    }
    if (publisherCount === 0) {
        throw new error_handler_1.AppError(400, "Validation failed", [
            { field: "publisherId", message: "Publisher does not exist" }
        ]);
    }
    if (genreCount !== genreIds.length) {
        throw new error_handler_1.AppError(400, "Validation failed", [
            { field: "genres", message: "One or more genres do not exist" }
        ]);
    }
};
const getSortDirection = (query) => (query.order ?? query.sortOrder ?? "asc") === "desc" ? "desc" : "asc";
const buildWhereClause = (query) => ({
    deletedAt: null,
    ...(query.title
        ? {
            title: {
                contains: query.title,
                mode: client_1.Prisma.QueryMode.insensitive
            }
        }
        : {}),
    ...(query.language
        ? {
            language: {
                equals: query.language,
                mode: client_1.Prisma.QueryMode.insensitive
            }
        }
        : {}),
    ...(query.year ? { publishedYear: query.year } : {}),
    ...(query.author
        ? {
            author: {
                OR: [
                    {
                        firstName: {
                            contains: query.author,
                            mode: client_1.Prisma.QueryMode.insensitive
                        }
                    },
                    {
                        lastName: {
                            contains: query.author,
                            mode: client_1.Prisma.QueryMode.insensitive
                        }
                    }
                ]
            }
        }
        : {}),
    ...(query.publisher
        ? {
            publisher: {
                name: {
                    contains: query.publisher,
                    mode: client_1.Prisma.QueryMode.insensitive
                }
            }
        }
        : {}),
    ...(query.genre
        ? {
            genres: {
                some: {
                    name: {
                        equals: query.genre,
                        mode: client_1.Prisma.QueryMode.insensitive
                    }
                }
            }
        }
        : {})
});
const listBooks = async (query) => {
    const where = buildWhereClause(query);
    const orderBy = query.sortBy === "publishedYear"
        ? { publishedYear: getSortDirection(query) }
        : { title: getSortDirection(query) };
    const [totalItems, items] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.book.count({ where }),
        prisma_1.prisma.book.findMany({
            where,
            include: bookInclude,
            orderBy,
            skip: (query.page - 1) * query.limit,
            take: query.limit
        })
    ]);
    return (0, pagination_1.createPaginatedResponse)(items.map((book) => mapBook(book)), query.page, query.limit, totalItems);
};
exports.listBooks = listBooks;
const getBookById = async (id) => {
    const book = await prisma_1.prisma.book.findFirst({
        where: { id, deletedAt: null },
        include: bookInclude
    });
    if (!book) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    return mapBook(book);
};
exports.getBookById = getBookById;
const createBook = async (input) => {
    await assertRelationsExist(input.authorId, input.publisherId, input.genres);
    const book = await prisma_1.prisma.book.create({
        data: {
            title: input.title,
            isbn: input.isbn,
            publishedYear: input.publishedYear,
            pageCount: input.pageCount,
            language: input.language,
            description: input.description,
            coverImage: input.coverImage,
            author: { connect: { id: input.authorId } },
            publisher: { connect: { id: input.publisherId } },
            genres: { connect: input.genres.map((id) => ({ id })) }
        },
        include: bookInclude
    });
    return mapBook(book);
};
exports.createBook = createBook;
const updateBook = async (id, input) => {
    const existingBook = await prisma_1.prisma.book.findFirst({
        where: { id, deletedAt: null },
        include: { genres: true }
    });
    if (!existingBook) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const nextAuthorId = input.authorId ?? existingBook.authorId;
    const nextPublisherId = input.publisherId ?? existingBook.publisherId;
    const nextGenreIds = input.genres ?? existingBook.genres.map((genre) => genre.id);
    await assertRelationsExist(nextAuthorId, nextPublisherId, nextGenreIds);
    const book = await prisma_1.prisma.book.update({
        where: { id },
        data: {
            title: input.title,
            isbn: input.isbn,
            publishedYear: input.publishedYear,
            pageCount: input.pageCount,
            language: input.language,
            description: input.description,
            coverImage: input.coverImage,
            author: { connect: { id: nextAuthorId } },
            publisher: { connect: { id: nextPublisherId } },
            genres: { set: nextGenreIds.map((genreId) => ({ id: genreId })) }
        },
        include: bookInclude
    });
    return mapBook(book);
};
exports.updateBook = updateBook;
const deleteBook = async (id) => {
    const deletedAt = new Date();
    const [deleted] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.book.updateMany({
            where: { id, deletedAt: null },
            data: { deletedAt }
        }),
        prisma_1.prisma.review.updateMany({
            where: { bookId: id, deletedAt: null },
            data: { deletedAt }
        })
    ]);
    if (deleted.count === 0) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
};
exports.deleteBook = deleteBook;
const createReview = async (bookId, input) => {
    const bookExists = await prisma_1.prisma.book.count({ where: { id: bookId, deletedAt: null } });
    if (bookExists === 0) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const review = await prisma_1.prisma.review.create({
        data: {
            book: { connect: { id: bookId } },
            userName: input.userName,
            rating: input.rating,
            comment: input.comment
        }
    });
    return mapReview(review);
};
exports.createReview = createReview;
const getBookReviews = async (bookId, query) => {
    const bookExists = await prisma_1.prisma.book.count({ where: { id: bookId, deletedAt: null } });
    if (bookExists === 0) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const bookReviews = await prisma_1.prisma.review.findMany({
        where: {
            bookId,
            deletedAt: null,
            ...(query?.rating ? { rating: query.rating } : {})
        },
        orderBy: { createdAt: query?.order === "asc" ? "asc" : "desc" }
    });
    return bookReviews.map((review) => mapReview(review));
};
exports.getBookReviews = getBookReviews;
const getAverageRating = async (bookId) => {
    const bookExists = await prisma_1.prisma.book.count({ where: { id: bookId, deletedAt: null } });
    if (bookExists === 0) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const result = await prisma_1.prisma.review.aggregate({
        where: { bookId, deletedAt: null },
        _avg: { rating: true },
        _count: { rating: true }
    });
    return {
        bookId,
        averageRating: Number((result._avg.rating ?? 0).toFixed(2)),
        reviewCount: result._count.rating
    };
};
exports.getAverageRating = getAverageRating;
const getReviewById = async (id) => {
    const review = await prisma_1.prisma.review.findFirst({
        where: { id, deletedAt: null }
    });
    if (!review) {
        throw new error_handler_1.AppError(404, "Review not found");
    }
    return mapReview(review);
};
exports.getReviewById = getReviewById;
const updateReview = async (id, input) => {
    const existingReview = await prisma_1.prisma.review.findFirst({
        where: { id, deletedAt: null }
    });
    if (!existingReview) {
        throw new error_handler_1.AppError(404, "Review not found");
    }
    const review = await prisma_1.prisma.review.update({
        where: { id },
        data: {
            userName: input.userName,
            rating: input.rating,
            comment: input.comment
        }
    });
    return mapReview(review);
};
exports.updateReview = updateReview;
const deleteReview = async (id) => {
    const deleted = await prisma_1.prisma.review.updateMany({
        where: { id, deletedAt: null },
        data: { deletedAt: new Date() }
    });
    if (deleted.count === 0) {
        throw new error_handler_1.AppError(404, "Review not found");
    }
};
exports.deleteReview = deleteReview;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReview = exports.updateReview = exports.getReviewById = exports.getAverageRating = exports.getBookReviews = exports.createReview = exports.deleteBook = exports.updateBook = exports.createBook = exports.getBookById = exports.listBooks = void 0;
const mock_data_1 = require("../data/mock-data");
const error_handler_1 = require("../middleware/error-handler");
const pagination_1 = require("../utils/pagination");
const generateId = (existingItems) => {
    const maxId = existingItems.reduce((currentMax, item) => Math.max(currentMax, item.id), 0);
    return maxId + 1;
};
const isActiveBook = (book) => book.deletedAt === null;
const isActiveReview = (review) => review.deletedAt === null;
const findAuthorFullNameById = (authorId) => {
    const author = mock_data_1.authors.find((item) => item.id === authorId);
    return author ? `${author.firstName} ${author.lastName}` : "";
};
const findPublisherNameById = (publisherId) => {
    const publisher = mock_data_1.publishers.find((item) => item.id === publisherId);
    return publisher?.name ?? "";
};
const hasGenreName = (book, genreName) => book.genres.some((genreId) => {
    const genre = mock_data_1.genres.find((item) => item.id === genreId);
    return genre?.name.toLowerCase() === genreName.toLowerCase();
});
const mapReview = (review) => ({
    id: review.id,
    bookId: review.bookId,
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt
});
const mapBookWithRelations = (book) => ({
    id: book.id,
    title: book.title,
    isbn: book.isbn,
    publishedYear: book.publishedYear,
    pageCount: book.pageCount,
    language: book.language,
    description: book.description,
    coverImage: book.coverImage,
    authorId: book.authorId,
    publisherId: book.publisherId,
    genres: book.genres,
    createdAt: book.createdAt,
    updatedAt: book.updatedAt,
    author: mock_data_1.authors.find((author) => author.id === book.authorId) ?? null,
    publisher: mock_data_1.publishers.find((publisher) => publisher.id === book.publisherId) ?? null,
    genreDetails: mock_data_1.genres.filter((genre) => book.genres.includes(genre.id)),
    reviews: mock_data_1.reviews
        .filter((review) => review.bookId === book.id && isActiveReview(review))
        .map((review) => mapReview(review))
});
const assertRelationsExist = (authorId, publisherId, genreIds) => {
    const authorExists = mock_data_1.authors.some((author) => author.id === authorId);
    const publisherExists = mock_data_1.publishers.some((publisher) => publisher.id === publisherId);
    const invalidGenreIds = genreIds.filter((genreId) => !mock_data_1.genres.some((genre) => genre.id === genreId));
    if (!authorExists) {
        throw new error_handler_1.AppError(400, "Validation failed", [
            { field: "authorId", message: "Author does not exist" }
        ]);
    }
    if (!publisherExists) {
        throw new error_handler_1.AppError(400, "Validation failed", [
            { field: "publisherId", message: "Publisher does not exist" }
        ]);
    }
    if (invalidGenreIds.length > 0) {
        throw new error_handler_1.AppError(400, "Validation failed", [
            { field: "genres", message: `Invalid genre ids: ${invalidGenreIds.join(", ")}` }
        ]);
    }
};
const listBooks = async (query) => {
    const sortDirection = query.order ?? query.sortOrder ?? "asc";
    const filteredBooks = mock_data_1.books
        .filter((book) => isActiveBook(book))
        .filter((book) => {
        const titleMatch = query.title
            ? book.title.toLowerCase().includes(query.title.toLowerCase())
            : true;
        const authorMatch = query.author
            ? findAuthorFullNameById(book.authorId).toLowerCase().includes(query.author.toLowerCase())
            : true;
        const publisherMatch = query.publisher
            ? findPublisherNameById(book.publisherId).toLowerCase().includes(query.publisher.toLowerCase())
            : true;
        const languageMatch = query.language
            ? book.language.toLowerCase() === query.language.toLowerCase()
            : true;
        const genreMatch = query.genre ? hasGenreName(book, query.genre) : true;
        const yearMatch = query.year ? book.publishedYear === query.year : true;
        return titleMatch && authorMatch && publisherMatch && languageMatch && genreMatch && yearMatch;
    })
        .sort((leftBook, rightBook) => {
        const direction = sortDirection === "desc" ? -1 : 1;
        if (query.sortBy === "publishedYear") {
            return (leftBook.publishedYear - rightBook.publishedYear) * direction;
        }
        return leftBook.title.localeCompare(rightBook.title) * direction;
    });
    const startIndex = (query.page - 1) * query.limit;
    const endIndex = startIndex + query.limit;
    const pageItems = filteredBooks.slice(startIndex, endIndex).map((book) => mapBookWithRelations(book));
    return (0, pagination_1.createPaginatedResponse)(pageItems, query.page, query.limit, filteredBooks.length);
};
exports.listBooks = listBooks;
const getBookById = async (id) => {
    const book = mock_data_1.books.find((item) => item.id === id && isActiveBook(item));
    if (!book) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    return mapBookWithRelations(book);
};
exports.getBookById = getBookById;
const createBook = async (input) => {
    assertRelationsExist(input.authorId, input.publisherId, input.genres);
    const duplicateIsbn = mock_data_1.books.some((book) => book.isbn === input.isbn);
    if (duplicateIsbn) {
        throw new error_handler_1.AppError(409, "Validation failed", [
            { field: "isbn", message: "Book with this ISBN already exists" }
        ]);
    }
    const now = new Date();
    const newBook = {
        id: generateId(mock_data_1.books),
        ...input,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
    };
    mock_data_1.books.push(newBook);
    return mapBookWithRelations(newBook);
};
exports.createBook = createBook;
const updateBook = async (id, input) => {
    const bookIndex = mock_data_1.books.findIndex((book) => book.id === id && isActiveBook(book));
    if (bookIndex === -1) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const currentBook = mock_data_1.books[bookIndex];
    const nextAuthorId = input.authorId ?? currentBook.authorId;
    const nextPublisherId = input.publisherId ?? currentBook.publisherId;
    const nextGenres = input.genres ?? currentBook.genres;
    assertRelationsExist(nextAuthorId, nextPublisherId, nextGenres);
    if (input.isbn) {
        const duplicateIsbn = mock_data_1.books.some((book) => book.id !== id && book.isbn === input.isbn);
        if (duplicateIsbn) {
            throw new error_handler_1.AppError(409, "Validation failed", [
                { field: "isbn", message: "Book with this ISBN already exists" }
            ]);
        }
    }
    const updatedBook = {
        ...currentBook,
        ...input,
        updatedAt: new Date()
    };
    mock_data_1.books[bookIndex] = updatedBook;
    return mapBookWithRelations(updatedBook);
};
exports.updateBook = updateBook;
const deleteBook = async (id) => {
    const bookIndex = mock_data_1.books.findIndex((book) => book.id === id && isActiveBook(book));
    if (bookIndex === -1) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const deletedAt = new Date();
    mock_data_1.books[bookIndex] = {
        ...mock_data_1.books[bookIndex],
        deletedAt
    };
    for (let index = 0; index < mock_data_1.reviews.length; index += 1) {
        if (mock_data_1.reviews[index].bookId === id && isActiveReview(mock_data_1.reviews[index])) {
            mock_data_1.reviews[index] = {
                ...mock_data_1.reviews[index],
                deletedAt
            };
        }
    }
};
exports.deleteBook = deleteBook;
const createReview = async (bookId, input) => {
    const bookExists = mock_data_1.books.some((book) => book.id === bookId && isActiveBook(book));
    if (!bookExists) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const review = {
        id: generateId(mock_data_1.reviews),
        bookId,
        ...input,
        createdAt: new Date(),
        deletedAt: null
    };
    mock_data_1.reviews.push(review);
    return mapReview(review);
};
exports.createReview = createReview;
const getBookReviews = async (bookId, query) => {
    const bookExists = mock_data_1.books.some((book) => book.id === bookId && isActiveBook(book));
    if (!bookExists) {
        throw new error_handler_1.AppError(404, "Book not found");
    }
    const sortDirection = query?.order === "asc" ? 1 : -1;
    return mock_data_1.reviews
        .filter((review) => {
        const bookMatch = review.bookId === bookId;
        const ratingMatch = query?.rating ? review.rating === query.rating : true;
        const activeMatch = isActiveReview(review);
        return bookMatch && ratingMatch && activeMatch;
    })
        .sort((leftReview, rightReview) => {
        return (leftReview.createdAt.getTime() - rightReview.createdAt.getTime()) * sortDirection;
    })
        .map((review) => mapReview(review));
};
exports.getBookReviews = getBookReviews;
const getAverageRating = async (bookId) => {
    const bookReviews = await (0, exports.getBookReviews)(bookId);
    const reviewCount = bookReviews.length;
    if (reviewCount === 0) {
        return {
            bookId,
            averageRating: 0,
            reviewCount: 0
        };
    }
    const totalRating = bookReviews.reduce((sum, review) => sum + review.rating, 0);
    return {
        bookId,
        averageRating: Number((totalRating / reviewCount).toFixed(2)),
        reviewCount
    };
};
exports.getAverageRating = getAverageRating;
const getReviewById = async (id) => {
    const review = mock_data_1.reviews.find((item) => item.id === id && isActiveReview(item));
    if (!review) {
        throw new error_handler_1.AppError(404, "Review not found");
    }
    return mapReview(review);
};
exports.getReviewById = getReviewById;
const updateReview = async (id, input) => {
    const reviewIndex = mock_data_1.reviews.findIndex((review) => review.id === id && isActiveReview(review));
    if (reviewIndex === -1) {
        throw new error_handler_1.AppError(404, "Review not found");
    }
    const updatedReview = {
        ...mock_data_1.reviews[reviewIndex],
        ...input
    };
    mock_data_1.reviews[reviewIndex] = updatedReview;
    return mapReview(updatedReview);
};
exports.updateReview = updateReview;
const deleteReview = async (id) => {
    const reviewIndex = mock_data_1.reviews.findIndex((review) => review.id === id && isActiveReview(review));
    if (reviewIndex === -1) {
        throw new error_handler_1.AppError(404, "Review not found");
    }
    mock_data_1.reviews[reviewIndex] = {
        ...mock_data_1.reviews[reviewIndex],
        deletedAt: new Date()
    };
};
exports.deleteReview = deleteReview;

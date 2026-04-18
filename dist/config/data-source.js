"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dataSourceMode = void 0;
const rawDataSource = process.env.DATA_SOURCE?.toLowerCase();
exports.dataSourceMode = rawDataSource === "postgres" ? "postgres" : "mock";

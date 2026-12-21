import type { RequestHandler } from 'msw'

// Handler mặc định dùng chung; test từng feature dùng server.use(...) để ghi đè.
export const handlers: RequestHandler[] = []

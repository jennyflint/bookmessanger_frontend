import type { ActionResponse } from "./action";

export type ExportBookFormat = 'html' | 'pdf' | 'epub' | 'json'
export type DownloadBookStatus = 'new' | 'pending' | 'completed' | 'failed' | 'removed'
export type ParserMode = 'spacy' | 'spacy_llm' | 'llm'
/**
 * Uploaded books are kept for a limited time (a backend setting). After that the
 * backend removes their files and marks the book as expired: only DELETE still works.
 */
export type BookStatus = 'active' | 'expired'

export interface ParserOption<T extends string = string> {
  value: T
  label: string
}

/** Response of GET /book/parser/options */
export interface ParserOptionsResponse {
  modes: ParserOption<ParserMode>[]
  llm_providers: ParserOption[]
  default_mode: ParserMode
  default_llm_provider: string | null
}

/** Body of POST /book/parse/{book_id}. Empty means "use the values saved with the book". */
export type ReparseBookParams = {
  parser_mode?: ParserMode
  llm_provider?: string
}

/**
 * Public id of a book: a UUID string such as "c47864c7-e0cf-47cf-91de-75e48d902826".
 * Books no longer have numeric ids; export ids (DownloadBook.id) are still numbers.
 */
export type BookId = string

/** Response of POST /book/upload and POST /book/parse/{book_id} */
export interface BookParseResponse {
  id: BookId
  name: string
  parser_mode: ParserMode
  llm_provider: string | null
}

export interface CompleteBookResponse {
  id: number;
  name: string;
  created_at: string; // ISO 8601 string, e.g., "2023-10-25T14:30:00Z"
  updated_at: string;
}

export interface BookDetailResponse {
  id: BookId;
  original_name: string;
  created_at: string;
  updated_at: string;
  complete_books: CompleteBookResponse[];
  actions: ActionResponse[];
  parser_mode: ParserMode;
  llm_provider: string | null;
  /** Always set on the client: an older backend without the field is treated as 'active' */
  status: BookStatus;
}

/** A character of `POST /book/convert/{id}`: the avatar is required there */
export interface ExportCharacter {
  id: number
  name: string
  avatar: string
}

export type DownloadBookParams = {
  format: ExportBookFormat
  characters: ExportCharacter[]
  /** Required for every format but JSON */
  template?: string
  /** Include the narration after a line ("author_part") in the export */
  show_author_text: boolean
}

/** An export of a book; its id stays numeric */
export type DownloadBook = {
  id: number;
  name: string;
  status: DownloadBookStatus;
  format: ExportBookFormat;
  created_at: string;
  updated_at: string;
}
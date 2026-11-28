import type { ActionStatus } from '~/types/action'
import type { BookId } from '~/types/book'
import type { TemplateGenerationState } from '~/types/templateBuilder'
export type SocketConvertStatus = 'processing' | 'completed' | 'failed' | 'removed' | 'new';

export interface BookConvertedEvent {
  type: 'book_converted'
  /** UUID string, compare with the book id as a string */
  book_id: BookId
  convert_item_id: number
  status: SocketConvertStatus
}

export interface CreateBookModelEvent {
  type: 'create_book_model'
  /** UUID string, compare with the book id as a string */
  book_id: BookId
  status: ActionStatus
  /** Present only when status is 'failed' */
  error?: string
}

/** Progress and result of `POST /template/llm/generate` */
export interface TemplateGenerationEvent extends TemplateGenerationState {
  type: 'template_generation'
}

export type WebSocketPayload = BookConvertedEvent | CreateBookModelEvent | TemplateGenerationEvent

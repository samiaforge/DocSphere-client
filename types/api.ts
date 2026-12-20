export interface ListMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
  meta?: ListMeta
  errors?: string[]
}

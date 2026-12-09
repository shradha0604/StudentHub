import { apiClient } from './api'
import { libraryMockService } from './libraryMockService'
import type {
  CreateBookInput,
  CreateNoteInput,
  CreateResourceInput,
  LearningResource,
  LibraryBook,
  LibraryNote,
  LibraryService,
  LibrarySnapshot,
  UpdateBookInput,
  UpdateNoteInput,
} from '../types/library'

export const libraryApiService: LibraryService = {
  async fetchLibrary(): Promise<LibrarySnapshot> {
    const { data } = await apiClient.get<LibrarySnapshot>('/library')
    return data
  },

  async createBook(input: CreateBookInput): Promise<LibraryBook> {
    const { data } = await apiClient.post<LibraryBook>('/library/books', input)
    return data
  },

  async updateBook(id: string, input: UpdateBookInput): Promise<LibraryBook> {
    const { data } = await apiClient.patch<LibraryBook>(`/library/books/${id}`, input)
    return data
  },

  async removeBook(id: string): Promise<void> {
    await apiClient.delete(`/library/books/${id}`)
  },

  async createNote(input: CreateNoteInput): Promise<LibraryNote> {
    const { data } = await apiClient.post<LibraryNote>('/library/notes', input)
    return data
  },

  async updateNote(id: string, input: UpdateNoteInput): Promise<LibraryNote> {
    const { data } = await apiClient.patch<LibraryNote>(`/library/notes/${id}`, input)
    return data
  },

  async removeNote(id: string): Promise<void> {
    await apiClient.delete(`/library/notes/${id}`)
  },

  async createResource(input: CreateResourceInput): Promise<LearningResource> {
    const { data } = await apiClient.post<LearningResource>('/library/resources', input)
    return data
  },

  async removeResource(id: string): Promise<void> {
    await apiClient.delete(`/library/resources/${id}`)
  },

  async resetDemoData(): Promise<LibrarySnapshot> {
    return libraryMockService.resetDemoData()
  },
}

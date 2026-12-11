import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer - manually define methods for context bridge compatibility
const api = {
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getPlatform: () => ipcRenderer.invoke('app:getPlatform')
  },
  books: {
    getAll: (
      page?: number,
      perPage?: number,
      orderBy?: string,
      order?: 'asc' | 'desc',
      isbnPrefix?: string,
      needsBarcodeSticker?: boolean,
      tagIds?: number[]
    ) =>
      ipcRenderer.invoke(
        'books:getAll',
        page,
        perPage,
        orderBy,
        order,
        isbnPrefix,
        needsBarcodeSticker,
        tagIds
      ),
    getById: (isbn: string) => ipcRenderer.invoke('books:getById', isbn),
    getBookDetails: (isbn: string) => ipcRenderer.invoke('books:getBookDetails', isbn),
    create: (data: {
      isbn: string
      title: string
      author?: string
      publisher?: string
      totalStock?: number
      needsBarcodeSticker?: boolean
      tagIds?: number[]
    }) => ipcRenderer.invoke('books:create', data),
    updateDetails: (
      isbn: string,
      details: { title: string; author?: string; publisher?: string; tagIds?: number[] }
    ) => ipcRenderer.invoke('books:updateDetails', isbn, details),
    updateStock: (isbn: string, stockCount: number) =>
      ipcRenderer.invoke('books:updateStock', isbn, stockCount),
    incrementStockByOne: (isbn: string) => ipcRenderer.invoke('books:incrementStockByOne', isbn),
    decrementStockByOne: (isbn: string) => ipcRenderer.invoke('books:decrementStockByOne', isbn),
    delete: (isbn: string) => ipcRenderer.invoke('books:delete', isbn),
    bulkDelete: (isbns: string[]) => ipcRenderer.invoke('books:bulkDelete', isbns),
    bulkUpdateTags: (isbns: string[], tagIds: number[]) =>
      ipcRenderer.invoke('books:bulkUpdateTags', isbns, tagIds),
    bulkAddTag: (isbns: string[], tagIds: number[]) =>
      ipcRenderer.invoke('books:bulkAddTag', isbns, tagIds),
    bulkRemoveTag: (isbns: string[], tagIds: number[]) =>
      ipcRenderer.invoke('books:bulkRemoveTag', isbns, tagIds),
    addStock: (isbn: string, count: number) => ipcRenderer.invoke('books:addStock', isbn, count),
    discardBooks: (isbn: string, count: number, note?: string) =>
      ipcRenderer.invoke('books:discardBooks', isbn, count, note),
    getDiscardedBooks: (page?: number, perPage?: number, tagIds?: number[]) =>
      ipcRenderer.invoke('books:getDiscardedBooks', page, perPage, tagIds)
  },
  tags: {
    getAll: () => ipcRenderer.invoke('tags:getAll'),
    getById: (id: number) => ipcRenderer.invoke('tags:getById', id),
    create: (name: string) => ipcRenderer.invoke('tags:create', name),
    update: (id: number, data: { name?: string; description?: string; color?: string }) =>
      ipcRenderer.invoke('tags:update', id, data),
    createMany: (names: string[]) => ipcRenderer.invoke('tags:createMany', names),
    delete: (id: number) => ipcRenderer.invoke('tags:delete', id),
    addTagsToBook: (isbn: string, tagIds: number[]) =>
      ipcRenderer.invoke('tags:addTagsToBook', isbn, tagIds),
    removeTagFromBook: (isbn: string, tagId: number) =>
      ipcRenderer.invoke('tags:removeTagFromBook', isbn, tagId)
  },
  auth: {
    login: () => ipcRenderer.invoke('auth:login'),
    logout: () => ipcRenderer.invoke('auth:logout'),
    getStatus: () => ipcRenderer.invoke('auth:getStatus'),
    searchUsers: (query: string) => ipcRenderer.invoke('auth:searchUsers', query),
    getUserDetails: (email: string) => ipcRenderer.invoke('auth:getUserDetails', email)
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (settings: Record<string, unknown>) => ipcRenderer.invoke('settings:update', settings)
  },
  users: {
    getAll: (page?: number, perPage?: number, searchQuery?: string) =>
      ipcRenderer.invoke('users:getAll', page, perPage, searchQuery),
    searchExternal: (query: string) => ipcRenderer.invoke('users:searchExternal', query),
    getByEmail: (email: string) => ipcRenderer.invoke('users:getByEmail', email),
    updateName: (email: string, name: string) => ipcRenderer.invoke('users:updateName', email, name)
  },
  loans: {
    getAllActive: () => ipcRenderer.invoke('loans:getAllActive'),
    getUpcomingReturns: () => ipcRenderer.invoke('loans:getUpcomingReturns'),
    getReturnsToday: () => ipcRenderer.invoke('loans:getReturnsToday'),
    getPastLoans: (page: number, limit: number, query: string) =>
      ipcRenderer.invoke('loans:getPastLoans', page, limit, query),
    create: (data: {
      bookIsbns: string[]
      userEmail: string
      userName?: string
      dueDate?: Date | null
    }) => ipcRenderer.invoke('loans:create', data),
    returnBook: (loanId: number) => ipcRenderer.invoke('loans:returnBook', loanId),
    extendLoan: (loanId: number, dueDate: Date) =>
      ipcRenderer.invoke('loans:extendLoan', loanId, dueDate),
    bulkReturnBooks: (loanIds: number[]) => ipcRenderer.invoke('loans:bulkReturnBooks', loanIds),
    bulkExtendLoans: (loanIds: number[], dueDate: Date) =>
      ipcRenderer.invoke('loans:bulkExtendLoans', loanIds, dueDate)
  },
  dashboard: {
    getStats: () => ipcRenderer.invoke('dashboard:getStats')
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}

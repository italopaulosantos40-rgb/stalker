export interface Platform {
  name: string;
  url: string;
  category?: string;
}

export interface SearchResult {
  name: string;
  url: string;
  status: 'searching' | 'found' | 'not_found' | 'error';
  category?: string;
}

export type StorageKey = string;

export interface StorageRecord<T> {
  value: T;
  savedAt: string;
}

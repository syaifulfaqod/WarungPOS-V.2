export class BaseRepository<T extends { id: string }> {
  private collectionName: string;

  constructor(collectionName: string, initialData: T[] = []) {
    this.collectionName = collectionName;
    
    // Initialize if empty
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.collectionName);
      if (!stored) {
        localStorage.setItem(this.collectionName, JSON.stringify(initialData));
      }
    }
  }

  protected getStorage(): T[] {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(this.collectionName);
    return stored ? JSON.parse(stored) : [];
  }

  protected saveStorage(data: T[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.collectionName, JSON.stringify(data));
  }

  public getAll(): T[] {
    return this.getStorage();
  }

  public getById(id: string): T | undefined {
    return this.getStorage().find(item => item.id === id);
  }

  public create(item: T): T {
    const data = this.getStorage();
    data.push(item);
    this.saveStorage(data);
    return item;
  }

  public update(id: string, item: Partial<T>): T | null {
    const data = this.getStorage();
    const index = data.findIndex(i => i.id === id);
    if (index !== -1) {
      data[index] = { ...data[index], ...item };
      this.saveStorage(data);
      return data[index];
    }
    return null;
  }

  public delete(id: string): boolean {
    let data = this.getStorage();
    const initialLength = data.length;
    data = data.filter(item => item.id !== id);
    this.saveStorage(data);
    return data.length !== initialLength;
  }
}

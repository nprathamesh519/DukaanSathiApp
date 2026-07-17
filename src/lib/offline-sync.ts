import { supabase } from "@/integrations/supabase/client";

interface PendingMutation {
  id: string;
  table: string;
  type: "INSERT" | "UPDATE" | "ACTION";
  payload: any;
  match?: Record<string, any>; // for UPDATE
  timestamp: number;
}

const DB_NAME = "dukaansathi_offline_db";
const STORE_NAME = "mutations";

export class OfflineSync {
  private db: IDBDatabase | null = null;
  private isSyncing = false;
  private handlers: Record<string, (payload: any) => Promise<void>> = {};

  registerHandler(type: string, handler: (payload: any) => Promise<void>) {
    this.handlers[type] = handler;
  }

  async init() {
    return new Promise<void>((resolve, reject) => {
      if (!window.indexedDB) {
        console.warn("IndexedDB not supported");
        resolve();
        return;
      }
      
      const request = indexedDB.open(DB_NAME, 2);
      
      request.onerror = () => reject(request.error);
      
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (e: any) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
    });
  }

  async queueMutation(mutation: Omit<PendingMutation, "id" | "timestamp">) {
    if (!this.db) await this.init();
    if (!this.db) return false;

    const fullMutation: PendingMutation = {
      ...mutation,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };

    return new Promise<boolean>((resolve) => {
      const tx = this.db!.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.add(fullMutation);
      
      req.onsuccess = () => resolve(true);
      req.onerror = () => {
        console.error("Failed to queue offline mutation", req.error);
        resolve(false);
      };
    });
  }

  async getAllPending(): Promise<PendingMutation[]> {
    if (!this.db) await this.init();
    if (!this.db) return [];

    return new Promise((resolve) => {
      const tx = this.db!.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  async removeMutation(id: string) {
    if (!this.db) return;
    return new Promise<void>((resolve) => {
      const tx = this.db!.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  }

  async syncNow() {
    if (this.isSyncing || !navigator.onLine) return;
    this.isSyncing = true;
    
    try {
      const pending = await this.getAllPending();
      // Sort by timestamp so older mutations go first
      pending.sort((a, b) => a.timestamp - b.timestamp);

      for (const m of pending) {
        let success = false;
        try {
          if (m.type === "ACTION") {
             const handler = this.handlers[m.table]; // Here table is used as action type
             if (handler) {
               await handler(m.payload);
               success = true;
             } else {
               console.warn("No handler registered for offline action:", m.table);
               // keep it pending? No, if no handler we just skip or we can't do anything. 
               // Actually we will wait until handler is registered.
               continue; 
             }
          } else if (m.type === "INSERT") {
            const { error } = await supabase.from(m.table as any).insert(m.payload);
            if (!error) success = true;
            else console.error("Sync error insert:", error);
          } else if (m.type === "UPDATE") {
            let query = supabase.from(m.table as any).update(m.payload);
            if (m.match) {
              for (const [key, val] of Object.entries(m.match)) {
                query = query.eq(key, val);
              }
            }
            const { error } = await query;
            if (!error) success = true;
            else console.error("Sync error update:", error);
          }
        } catch (err) {
          console.error("Failed to sync mutation", err);
        }

        if (success) {
          await this.removeMutation(m.id);
        }
      }
    } finally {
      this.isSyncing = false;
    }
  }

  setupListeners() {
    window.addEventListener("online", () => {
      console.log("Back online, syncing pending changes...");
      this.syncNow();
    });
  }
}

export const syncManager = new OfflineSync();
// Wait for DOM
if (typeof window !== "undefined") {
  syncManager.init().then(() => syncManager.setupListeners());
}

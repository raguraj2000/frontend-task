import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Storage from 'expo-sqlite/kv-store';
import { File, Paths } from 'expo-file-system';
import { deliveriesApi } from '@/services/deliveriesApi';
import { deliveryCache } from '@/lib/deliveryCache';
import { authStorage } from '@/services/authStorage';
import { getErrorMessage, isNetworkError } from '@/services/api';
import { PendingChange } from '@/types';

// What the update screen gives us. The store adds the rest.
type NewChange = Omit<
  PendingChange,
  'changeId' | 'state' | 'error' | 'createdAt' | 'sentAt'
>;

interface ChangesStore {
  changes: PendingChange[]; // newest first
  addChange: (change: NewChange) => Promise<void>;
  syncChanges: () => Promise<void>;
  retryChange: (changeId: string) => void;
}

let isSyncing = false;
let syncAgain = false; // a save or Retry came in while a sync was running

export const useChangesStore = create<ChangesStore>()(
  persist(
    (set, get) => {
      const updateChange = (changeId: string, data: Partial<PendingChange>) =>
        set({
          changes: get().changes.map((c) =>
            c.changeId === changeId ? { ...c, ...data } : c,
          ),
        });

      // Sends every waiting change once, oldest first
      const sendWaitingChanges = async () => {
        // oldest first, so changes reach the server in the order they were made
        const waiting = get()
          .changes.filter((c) => c.state === 'waiting')
          .reverse();

        for (const change of waiting) {
          // an earlier change for this delivery failed -> wait for its Retry
          const hasFailedBefore = get().changes.some(
            (c) => c.state === 'failed' && c.deliveryId === change.deliveryId,
          );
          if (hasFailedBefore) continue;

          try {
            const updated = await deliveriesApi.updateDelivery(change);
            deliveryCache.save([updated]); // update screen opens with new data
            updateChange(change.changeId, {
              state: 'sent',
              sentAt: new Date().toISOString(),
            });
          } catch (error: any) {
            // no internet or session expired -> keep waiting, try later
            if (isNetworkError(error) || error.response.status === 401) return;

            // server rejected it -> failed, driver can Retry
            updateChange(change.changeId, {
              state: 'failed',
              error: getErrorMessage(error),
            });
          }
        }
      };

      return {
        changes: [],

        addChange: async (newChange) => {
          const changeId = `${newChange.deliveryId}-${Date.now()}`; // same id on every retry

          // Copy the photo into the app folder so it survives an app restart
          let photoUri = null;
          if (newChange.photoUri) {
            const saved = new File(Paths.document, `${changeId}.jpg`);
            await new File(newChange.photoUri).copy(saved);
            photoUri = saved.uri;
          }

          const change: PendingChange = {
            ...newChange,
            changeId,
            photoUri,
            state: 'waiting',
            error: null,
            createdAt: new Date().toISOString(),
            sentAt: null,
          };
          set({ changes: [change, ...get().changes] });
          get().syncChanges();
        },

        syncChanges: async () => {
          if (isSyncing) {
            syncAgain = true; // the running sync goes round once more
            return;
          }
          isSyncing = true;

          try {
            do {
              syncAgain = false;
              const { refreshToken } = await authStorage.getTokens();
              if (!refreshToken) break; // logged out
              await sendWaitingChanges();
            } while (syncAgain);
          } finally {
            isSyncing = false;
          }
        },

        retryChange: (changeId) => {
          updateChange(changeId, { state: 'waiting', error: null });
          get().syncChanges();
        },
      };
    },
    {
      name: 'pending-changes',
      storage: createJSONStorage(() => Storage), // saved on the phone
      partialize: (state) => ({ changes: state.changes }), // save data, not functions
      onRehydrateStorage: () => (state) => state?.syncChanges(), // app opened -> send
    },
  ),
);

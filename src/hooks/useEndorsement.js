import { useState, useEffect, useCallback } from "react";
import { doc, getDoc, runTransaction, serverTimestamp, deleteField } from "firebase/firestore";
import { db } from "../firebase";

export function useEndorsement(currentUserId, targetUserId) {
  const [hasEndorsed, setHasEndorsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const endorsementId = `${currentUserId}_${targetUserId}`;

  useEffect(() => {
    if (!currentUserId || !targetUserId) return;
    const check = async () => {
      const snap = await getDoc(doc(db, "endorsements", endorsementId));
      setHasEndorsed(snap.exists());
      setLoading(false);
    };
    check();
  }, [currentUserId, targetUserId, endorsementId]);

  const toggleVouch = useCallback(async () => {
    if (!currentUserId || currentUserId === targetUserId || busy) return;

    setBusy(true);
    const endorsementRef = doc(db, "endorsements", endorsementId);
    const userRef = doc(db, "users", targetUserId);

    try {
      const nowEndorsed = await runTransaction(db, async (tx) => {
        const existing = await tx.get(endorsementRef);
        const userSnap = await tx.get(userRef);
        const currentCount = userSnap.data()?.endorsementCount || 0;

        if (existing.exists()) {
          // Un-vouch
          tx.delete(endorsementRef);
          tx.update(userRef, { endorsementCount: Math.max(currentCount - 1, 0) });
          return false;
        } else {
          // Vouch
          tx.set(endorsementRef, {
            endorserId: currentUserId,
            endorsedUserId: targetUserId,
            createdAt: serverTimestamp(),
          });
          tx.update(userRef, { endorsementCount: currentCount + 1 });
          return true;
        }
      });

      setHasEndorsed(nowEndorsed);
    } finally {
      setBusy(false);
    }
  }, [currentUserId, targetUserId, endorsementId, busy]);

  return { hasEndorsed, toggleVouch, loading, busy };
}
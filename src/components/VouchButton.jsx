import { useEndorsement } from "../hooks/useEndorsement";

export default function VouchButton({ currentUserId, targetUserId, onToggle }) {
  const { hasEndorsed, toggleVouch, loading, busy } = useEndorsement(currentUserId, targetUserId);

  if (loading) return null;

  const handleClick = async () => {
    const wasEndorsed = hasEndorsed;
    await toggleVouch();
    onToggle?.(wasEndorsed ? -1 : 1);
  };

  return (
    <button
      onClick={handleClick}
      disabled={busy}
      className={hasEndorsed ? "vouched-btn" : "vouch-btn"}
    >
      {hasEndorsed ? "✓ Vouched (click to undo)" : "🤝 Vouch for this user"}
    </button>
  );
}
export function PastSalonBanner({
  eventName,
  currentName,
  onReturn,
}: {
  eventName: string;
  currentName: string;
  onReturn: () => void;
}) {
  return (
    <div
      role="status"
      className="flex flex-col gap-2 rounded-xl border border-[#92400e] bg-[#fde68a] px-3 py-2.5 text-sm leading-snug text-[#451a03]"
    >
      <p className="font-medium">
        Prošli salon. Beleške i ocene ostaju uz {eventName} i ne mešaju se sa trenutnim.
      </p>
      <button
        type="button"
        className="self-start rounded-lg bg-[#451a03] px-3 py-1.5 text-left text-sm font-semibold text-[#fde68a]"
        onClick={onReturn}
      >
        Vrati se na {currentName}
      </button>
    </div>
  );
}

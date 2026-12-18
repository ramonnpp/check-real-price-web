import { Plus } from 'lucide-react';

export default function AddOptionButton({
  onAdd,
  canAdd,
}: {
  onAdd: () => void;
  canAdd: boolean;
}) {
  if (!canAdd) return null;
  return (
    <button
      type="button"
      onClick={onAdd}
      className="flex h-14 min-w-[180px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-500 hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-300"
    >
      <Plus className="h-5 w-5" />
      Tambah Opsi
    </button>
  );
}

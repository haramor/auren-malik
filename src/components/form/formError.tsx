import { FaExclamationTriangle } from "react-icons/fa";

export default function FormError({
  message,
}: {
  message: string | null | undefined;
}) {
  if (!message) {
    return null;
  }

  return (
    <div className="bg-destructive/15 px-3 py-2.5 rounded-md flex items-center gap-x-2 text-sm text-destructive leading-4">
      <FaExclamationTriangle className="mr-[1px] flex-shrink-0" />
      <div>{message}</div>
    </div>
  );
}

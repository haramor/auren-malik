import { FaCheckCircle } from "react-icons/fa";

export default function FormSuccess({
  message,
}: {
  message: string | null | undefined;
}) {
  if (!message) {
    return null;
  }

  return (
    <div className="bg-emerald-500/15 px-3 py-2.5 rounded-md flex items-center gap-x-2 text-sm text-emerald-500 leading-4">
      <FaCheckCircle className="mr-[1px] flex-shrink-0" />
      <div>{message}</div>
    </div>
  );
}

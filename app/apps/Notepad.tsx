import { ABOUT_TEXT } from "../content/about";

export function Notepad() {
  return (
    <pre className="bevel-in bg-white p-2 m-0 whitespace-pre-wrap font-[var(--font-pixel)] text-black min-h-[180px]">
      {ABOUT_TEXT}
    </pre>
  );
}


import { useEditorState, type Editor } from "@tiptap/react";
import type { ReactElement } from "react";

interface EditorToolbarProps {
  editor: Editor | null;
  disabled: boolean;
}

const EditorToolbar = ({
  editor,
  disabled,
}: EditorToolbarProps): ReactElement => {
  const editorState = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isBold: editor?.isActive("bold") ?? false,
      isItalic: editor?.isActive("italic") ?? false,
      isBulletList: editor?.isActive("bulletList") ?? false,
      isOrderedList: editor?.isActive("orderedList") ?? false,
    }),
  });

  if (!editor || !editorState) {
    return <></>;
  }

  const btnClass = (isActive: boolean): string =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-100 text-indigo-700"
        : "text-stone-600 hover:bg-stone-100"
    }`;

  return (
    <div className="flex flex-wrap gap-2 border-b border-stone-200 px-3 py-2">
      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={btnClass(editorState.isBold)}
        aria-label="Bold"
        aria-pressed={editor.isActive("bold")}
      >
        B
      </button>

      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={btnClass(editorState.isItalic)}
        aria-label="Italic"
        aria-pressed={editor.isActive("italic")}
      >
        <span className="italic">I</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={btnClass(editorState.isBulletList)}
        aria-label="Bullet List"
        aria-pressed={editor.isActive("bulletList")}
      >
        • List
      </button>

      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={btnClass(editorState.isOrderedList)}
        aria-label="Numbered List"
        aria-pressed={editor.isActive("orderedList")}
      >
        1. List
      </button>
    </div>
  );
};

export default EditorToolbar;

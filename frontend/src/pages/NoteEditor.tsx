import {
  useEffect,
  useState,
  type ReactElement,
  type SubmitEvent,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Note } from "../types";
import { createNote, deleteNote, getNote, updateNote } from "../api/notes";
import StarterKit from "@tiptap/starter-kit";
import Loader from "../components/Loader";
import { getErrorMessage } from "../utils/error";
import { EditorContent, useEditor } from "@tiptap/react";
import EditorToolbar from "../components/EditorToolbar";

const NoteEditor = (): ReactElement => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const isEdit = Boolean(id);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const editor = useEditor({
    extensions: [StarterKit],
    content: "",
    autofocus: true,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
      setError("");
    },
    editorProps: {
      attributes: {
        id: "content",
        "aria-labelledby": "content-label",
        class:
          "min-h-48 px-4 py-3 text-sm text-stone-800 outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
      },
    },
  });
  useEffect(() => {
    if (!editor) return;

    editor.setEditable(!(submitting || deleting), false);
  }, [editor, submitting, deleting]);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    const fetchNote = async (): Promise<void> => {
      setLoading(true);
      setLoadError("");
      try {
        const note: Note = await getNote(Number(id));
        if (isMounted) {
          setTitle(note.title);
          setContent(note.content);

          editor?.commands.setContent(note.content || "", {
            emitUpdate: false,
          });
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(
            getErrorMessage(err, "Unable to load this note please try again!"),
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    void fetchNote();
    return () => {
      isMounted = false;
    };
  }, [id, editor]);

  const handleSubmit = async (
    e: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setError("");

    const trimTitle = title.trim();
    if (!trimTitle) {
      setError("Please enter a title for your note");
      return;
    }
    try {
      setSubmitting(true);
      const noteData = { title: trimTitle, content };

      if (isEdit && id) {
        await updateNote(Number(id), noteData);
      } else {
        await createNote(noteData);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to save your note please try again!"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDel = async (): Promise<void> => {
    if (!id) return;
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?",
    );
    if (!confirmed) return;

    setError("");
    try {
      setDeleting(true);
      await deleteNote(Number(id));
      navigate("/dashboard");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to delete this note please try again!"),
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader />;
  }
  if (loadError) {
    return (
      <div className="min-h-screen bg-stone-50">
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900">
              Notes
            </h1>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
            >
              Back to Dashboard
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-10">
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          >
            {loadError}
          </div>
        </main>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold tracking-tight text-stone-900">
            Notes
          </h1>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
              {isEdit ? "Edit Note" : "Create a Note"}
            </h2>
            <p className="mt-2 text-sm text-stone-500">
              {isEdit
                ? "Make changes to your note"
                : "Write down your thoughts and ideas"}
            </p>
          </div>
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError("");
                }}
                placeholder="Enter note title"
                maxLength={255}
                required
                readOnly={submitting || deleting}
                className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label
                id="content-label"
                htmlFor="content"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Content
              </label>
              <div className="rounded-lg border border-stone-300 bg-white transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                <EditorToolbar
                  editor={editor}
                  disabled={submitting || deleting}
                />
                <EditorContent
                  editor={editor}
                  disabled={submitting || deleting}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-5">
              <div>
                {isEdit && (
                  <button
                    type="button"
                    onClick={() => void handleDel()}
                    disabled={submitting || deleting}
                    className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  disabled={submitting || deleting}
                  className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || deleting}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default NoteEditor;

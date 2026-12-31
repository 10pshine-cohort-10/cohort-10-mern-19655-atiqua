import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import NoteEditor from "../pages/NoteEditor";
import { createNote, deleteNote, getNote, updateNote } from "../api/notes";
import type { Note } from "../types";

jest.mock("../api/notes", () => ({
  createNote: jest.fn(),
  deleteNote: jest.fn(),
  getNote: jest.fn(),
  updateNote: jest.fn(),
}));
const mockGetHTML = jest.fn(() => "<p>Test content</p>");
const mockOnUpdate = jest.fn();
const mockEditor = {
  getHTML: mockGetHTML,
  setEditable: jest.fn(),
  commands: {
    setContent: jest.fn(),
  },
};
jest.mock("@tiptap/react", () => ({
  useEditor: jest.fn(
    (options: {
      onUpdate: (event: { editor: { getHTML: () => string } }) => void;
    }) => {
      mockOnUpdate.mockImplementation(options.onUpdate);

      return mockEditor;
    },
  ),

  EditorContent: () => (
    <div
      id="content"
      aria-labelledby="content-label"
      data-testid="editor-content"
    />
  ),
}));

jest.mock("../components/EditorToolbar", () => ({
  __esModule: true,
  default: () => <div data-testid="editor-toolbar" />,
}));

const mockedCreateNote = jest.mocked(createNote);
const mockedDeleteNote = jest.mocked(deleteNote);
const mockedGetNote = jest.mocked(getNote);
const mockedUpdateNote = jest.mocked(updateNote);

const mockNote: Note = {
  id: 1,
  user_id: 1,
  title: "My Test Note",
  content: "<p>My test content</p>",
  created_at: "2026-12-18T10:00:00.000Z",
  updated_at: "2026-12-18T10:00:00.000Z",
};

const renderNoteEditor = (initialPath = "/notes/new") => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/notes/new" element={<NoteEditor />} />
        <Route path="/notes/:id" element={<NoteEditor />} />
        <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("NoteEditor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  it("renders the create note form", () => {
    renderNoteEditor();

    expect(
      screen.getByRole("heading", { name: "Create a Note" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Content")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();

    expect(screen.getByTestId("editor-toolbar")).toBeInTheDocument();
    expect(screen.getByTestId("editor-content")).toBeInTheDocument();
  });
  it("prevents submission when title is empty", () => {
    renderNoteEditor();

    const titleInput = screen.getByLabelText("Title");

    expect(titleInput).toBeRequired();
    expect(titleInput).toBeInvalid();

    expect(mockedCreateNote).not.toHaveBeenCalled();
  });

  it("shows an error when title contains only spaces", async () => {
    renderNoteEditor();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "    " },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Please enter a title for your note"),
    ).toBeInTheDocument();

    expect(mockedCreateNote).not.toHaveBeenCalled();
  });
  it("creates a note successfully and navigates to dashboard", async () => {
    mockedCreateNote.mockResolvedValue(mockNote);

    renderNoteEditor();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "  My New Note  " },
    });
    
    act(() => {
      mockOnUpdate({
        editor: {
          getHTML: () => "<p>Test content</p>",
        },
      });
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(mockedCreateNote).toHaveBeenCalledWith({
        title: "My New Note",
        content: "<p>Test content</p>",
      });
    });

    expect(
      await screen.findByRole("heading", { name: "Dashboard Page" }),
    ).toBeInTheDocument();
  });

it("loads an existing note for editing", async () => {
  mockedGetNote.mockResolvedValue(mockNote);

  renderNoteEditor("/notes/1");

  expect(
    await screen.findByRole("heading", { name: "Edit Note" }),
  ).toBeInTheDocument();

  expect(mockedGetNote).toHaveBeenCalledWith(1);

  expect(screen.getByLabelText("Title")).toHaveValue("My Test Note");

  expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();

  expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
});

it("updates an existing note successfully and navigates to dashboard", async () => {
  mockedGetNote.mockResolvedValue(mockNote);

  mockedUpdateNote.mockResolvedValue({
    ...mockNote,
    title: "Updated Note",
    content: "<p>Updated content</p>",
  });

  renderNoteEditor("/notes/1");

  const titleInput = await screen.findByLabelText("Title");

  expect(titleInput).toHaveValue("My Test Note");

  fireEvent.change(titleInput, {
    target: { value: "Updated Note" },
  });

  act(() => {
    mockOnUpdate({
      editor: {
        getHTML: () => "<p>Updated content</p>",
      },
    });
  });

  fireEvent.click(screen.getByRole("button", { name: "Save" }));

  await waitFor(() => {
    expect(mockedUpdateNote).toHaveBeenCalledWith(1, {
      title: "Updated Note",
      content: "<p>Updated content</p>",
    });
  });

  expect(
    await screen.findByRole("heading", { name: "Dashboard Page" }),
  ).toBeInTheDocument();
});
it("deletes a note successfully and navigates to dashboard", async () => {
  mockedGetNote.mockResolvedValue(mockNote);
  mockedDeleteNote.mockResolvedValue(undefined);

  const confirmSpy = jest
    .spyOn(window, "confirm")
    .mockReturnValue(true);

  renderNoteEditor("/notes/1");

  await screen.findByDisplayValue("My Test Note");

  fireEvent.click(screen.getByRole("button", { name: "Delete" }));

  await waitFor(() => {
    expect(confirmSpy).toHaveBeenCalled();
    expect(mockedDeleteNote).toHaveBeenCalledWith(1);
  });

  expect(
    await screen.findByRole("heading", { name: "Dashboard Page" }),
  ).toBeInTheDocument();

  confirmSpy.mockRestore();
});
it("does not delete a note when deletion is cancelled", async () => {
  mockedGetNote.mockResolvedValue(mockNote);

  const confirmSpy = jest
    .spyOn(window, "confirm")
    .mockReturnValue(false);

  renderNoteEditor("/notes/1");

  await screen.findByDisplayValue("My Test Note");

  fireEvent.click(screen.getByRole("button", { name: "Delete" }));

  expect(confirmSpy).toHaveBeenCalled();
  expect(mockedDeleteNote).not.toHaveBeenCalled();

  expect(screen.getByDisplayValue("My Test Note")).toBeInTheDocument();

  confirmSpy.mockRestore();
});
it("shows an error when deleting a note fails", async () => {
  mockedGetNote.mockResolvedValue(mockNote);

  mockedDeleteNote.mockRejectedValue(
    new Error("Unable to delete this note"),
  );

  const confirmSpy = jest
    .spyOn(window, "confirm")
    .mockReturnValue(true);

  renderNoteEditor("/notes/1");

  await screen.findByDisplayValue("My Test Note");

  fireEvent.click(screen.getByRole("button", { name: "Delete" }));

  expect(
    await screen.findByText("Unable to delete this note please try again!"),
  ).toBeInTheDocument();

  expect(mockedDeleteNote).toHaveBeenCalledWith(1);

  expect(screen.getByDisplayValue("My Test Note")).toBeInTheDocument();

  confirmSpy.mockRestore();
});
});

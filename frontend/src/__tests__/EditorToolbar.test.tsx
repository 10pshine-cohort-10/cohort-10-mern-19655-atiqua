import { render, screen, fireEvent } from "@testing-library/react";
import { useEditorState, type Editor } from "@tiptap/react";
import EditorToolbar from "../components/EditorToolbar";

jest.mock("@tiptap/react", () => ({
  ...jest.requireActual("@tiptap/react"),
  useEditorState: jest.fn(),
}));
interface MockChain {
  focus: jest.Mock<MockChain>;
  toggleBold: jest.Mock<MockChain>;
  toggleItalic: jest.Mock<MockChain>;
  toggleBulletList: jest.Mock<MockChain>;
  toggleOrderedList: jest.Mock<MockChain>;
  run: jest.Mock<boolean>;
}
const chain: MockChain = {
  focus: jest.fn<MockChain, []>(),
  toggleBold: jest.fn<MockChain, []>(),
  toggleItalic: jest.fn<MockChain, []>(),
  toggleBulletList: jest.fn<MockChain, []>(),
  toggleOrderedList: jest.fn<MockChain, []>(),
  run: jest.fn<boolean, []>(),
};
chain.focus.mockReturnValue(chain);
chain.toggleBold.mockReturnValue(chain);
chain.toggleItalic.mockReturnValue(chain);
chain.toggleBulletList.mockReturnValue(chain);
chain.toggleOrderedList.mockReturnValue(chain);

const mockedUseEditorState = jest.mocked(useEditorState);

const mockFocus = chain.focus;
const mockToggleBold = chain.toggleBold;
const mockToggleItalic = chain.toggleItalic;
const mockToggleBulletList = chain.toggleBulletList;
const mockToggleOrderedList = chain.toggleOrderedList;
const mockRun = chain.run;

const mockEditorChain = jest.fn(() => chain);
const mockIsActive = jest.fn(() => false);

const mockEditor = {
  chain: mockEditorChain,
  isActive: mockIsActive,
} as unknown as Editor;

describe("EditorToolbar", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockEditorChain.mockImplementation(() => chain);
    mockIsActive.mockReturnValue(false);
    mockFocus.mockImplementation(() => chain);
    mockToggleBold.mockImplementation(() => chain);
    mockToggleItalic.mockImplementation(() => chain);
    mockToggleBulletList.mockImplementation(() => chain);
    mockToggleOrderedList.mockImplementation(() => chain);
    mockRun.mockReturnValue(true);
    mockedUseEditorState.mockReturnValue({
      isBold: false,
      isItalic: false,
      isBulletList: false,
      isOrderedList: false,
    });
  });

  it("calls toggleBold when Bold button is clicked", () => {
    render(<EditorToolbar editor={mockEditor} disabled={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Bold" }));

    expect(mockToggleBold).toHaveBeenCalledTimes(1);
    expect(mockRun).toHaveBeenCalledTimes(1);
  });

  it("calls toggleItalic when Italic button is clicked", () => {
    render(<EditorToolbar editor={mockEditor} disabled={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Italic" }));

    expect(mockToggleItalic).toHaveBeenCalledTimes(1);
    expect(mockRun).toHaveBeenCalledTimes(1);
  });

  it("calls toggleBulletList when Bullet List button is clicked", () => {
    render(<EditorToolbar editor={mockEditor} disabled={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Bullet List" }));

    expect(mockToggleBulletList).toHaveBeenCalledTimes(1);
    expect(mockRun).toHaveBeenCalledTimes(1);
  });

  it("calls toggleOrderedList when Numbered List button is clicked", () => {
    render(<EditorToolbar editor={mockEditor} disabled={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Numbered List" }));

    expect(mockToggleOrderedList).toHaveBeenCalledTimes(1);
    expect(mockRun).toHaveBeenCalledTimes(1);
  });

  it("disables all four buttons when disabled is true", () => {
    render(<EditorToolbar editor={mockEditor} disabled={true} />);

    expect(screen.getByRole("button", { name: "Bold" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Italic" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Bullet List" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Numbered List" }),
    ).toBeDisabled();
  });

  it("does not render toolbar when editor is null", () => {
    render(<EditorToolbar editor={null} disabled={false} />);

    expect(
      screen.queryByRole("button", { name: "Bold" }),
    ).not.toBeInTheDocument();
  });
});

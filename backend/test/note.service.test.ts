
import { describe, it, afterEach } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import type { QueryResult, QueryResultRow } from "pg";
import { pool } from "../src/config/db.js";
import ApiError from "../src/utils/ApiError.js";
import {
  addNote,
  editNote,
  getNote,
  removeNote,
} from "../src/services/note.service.js";
import type { Note } from "../src/repositories/note.respository.js";

afterEach(() => {
  sinon.restore();
});

const fakeNote: Note = {
  id: 1,
  user_id: 1,
  title: "Test Note",
  content: "Test here",
  created_at: new Date(),
  updated_at: new Date(),
};

const mockQueryResult = <T extends QueryResultRow>(
  rows: T[],
  command = "SELECT",
  rowCount: number | null = rows.length
): QueryResult<T> => ({
  rows,
  command,
  rowCount,
  oid: 0,
  fields: [],
});

describe("Note service - addNote", () => {
  it("creates and returns a note", async () => {
    sinon.stub(pool, "query").resolves(
      mockQueryResult<Note>([fakeNote], "INSERT")
    );

    const res = await addNote(1, "Test Note", "Test here");

    expect(res).to.deep.equal(fakeNote);
  });
});

describe("Note service - getNote", () => {
  it("returns a note when it exists", async () => {
    sinon.stub(pool, "query").resolves(
      mockQueryResult<Note>([fakeNote])
    );

    const res = await getNote(1, 1);

    expect(res).to.deep.equal(fakeNote);
  });

  it("throws 404 when note does not belong to user", async () => {
    sinon.stub(pool, "query").resolves(
      mockQueryResult<Note>([])
    );

    try {
      await getNote(1, 2);
      throw new Error("Expected note search to fail");
    } catch (err) {
      expect(err).to.be.instanceOf(ApiError);
      expect((err as ApiError).statusCode).to.equal(404);
    }
  });
});

describe("Note service - editNote", () => {
  it("updates and returns a note", async () => {
    const updatedNote: Note = {
      ...fakeNote,
      title: "Update note",
      content: "updated content",
    };

    sinon.stub(pool, "query").resolves(
      mockQueryResult<Note>([updatedNote], "UPDATE")
    );

    const res = await editNote(
      1,
      1,
      "Update Note",
      "Updated content"
    );

    expect(res).to.deep.equal(updatedNote);
  });

  it("throws 404 when updating a missing note", async () => {
    sinon.stub(pool, "query").resolves(
      mockQueryResult<Note>([])
    );

    try {
      await editNote(99, 1, "Update Note", "Updated content");
      throw new Error("Expected update to fail");
    } catch (err) {
      expect(err).to.be.instanceOf(ApiError);
      expect((err as ApiError).statusCode).to.equal(404);
    }
  });
});

describe("Note service - removeNote", () => {
  it("deletes an existing note", async () => {
    sinon.stub(pool, "query").resolves(
      mockQueryResult<QueryResultRow>([], "DELETE", 1)
    );

    const res = await removeNote(1, 1);

    expect(res).to.equal(undefined);
  });

  it("throws 404 when deleting a missing note", async () => {
    sinon.stub(pool, "query").resolves(
      mockQueryResult<QueryResultRow>([], "DELETE", 0)
    );

    try {
      await removeNote(99, 1);
      throw new Error("Expected delete to fail");
    } catch (err) {
      expect(err).to.be.instanceOf(ApiError);
      expect((err as ApiError).statusCode).to.equal(404);
    }
  });
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { GET } from "../app/api/cv/route";
import { prisma } from "../lib/prisma";

test("lists only CV identifiers and titles, newest first", async () => {
  let query: unknown;
  Object.defineProperty(prisma.resume, "findMany", {
    configurable: true,
    value: async (args: unknown) => {
      query = args;
      return [{ id: "cv-2", title: "Second" }, { id: "cv-1", title: "First" }];
    },
  });

  const response = await GET(new Request("http://localhost/api/cv?list=1"));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(query, {
    select: { id: true, title: true },
    orderBy: { updatedAt: "desc" },
  });
  assert.deepEqual(await response.json(), [
    { id: "cv-2", title: "Second" },
    { id: "cv-1", title: "First" },
  ]);
});

test("returns an empty list when no CVs exist", async () => {
  Object.defineProperty(prisma.resume, "findMany", {
    configurable: true,
    value: async () => [],
  });
  const response = await GET(new Request("http://localhost/api/cv?list=1"));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
});

test("rejects a request for both a list and a specific CV", async () => {
  const response = await GET(new Request("http://localhost/api/cv?list=1&id=cv-1"));
  assert.equal(response.status, 400);
});

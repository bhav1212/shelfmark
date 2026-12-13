import { it, expect } from "vitest";
import { bookmark, example, nextBook, shelf } from "../src/books";
it("recommends only owned, eligible titles and explains actual overlaps", () => {
	const b = shelf(example);
	expect(nextBook(b, 0, new Set()).book.title).toBe(b[1].title);
	expect(nextBook(b, 0, new Set([1])).reason).toMatch(/No matching/);
	expect(() => nextBook(b, 0, new Set([1, 2, 3, 4]))).toThrow(/No unread/);
});
it("escapes user titles and rejects ambiguous duplicates", () => {
	const b = shelf("Ink & Glass | optics\nLight <study> | optics");
	expect(bookmark(b[0], nextBook(b, 0, new Set()))).toContain("&lt;study&gt;");
	expect(() => shelf("Map\nmap")).toThrow(/Duplicate/);
});

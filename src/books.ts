export type Book = { title: string; tags: string };
export const example = `A Garden of Small Experiments | plants garden science
Window Boxes in Winter | garden plants seasons
Walking the Old Canal | local walks history
Notes on Copper and Ink | printmaking craft
The City on Foot | walks city places`;
export function shelf(text: string): Book[] {
	const rows = text
		.split(/\r?\n/)
		.map((s) => s.trim())
		.filter(Boolean);
	if (rows.length < 2 || rows.length > 150)
		throw Error("Review 2–150 distinct titles first.");
	const seen = new Set<string>();
	return rows.map((row) => {
		const [title, tags = "", ...rest] = row.split("|").map((s) => s.trim());
		if (!title || title.length > 130 || tags.length > 250 || rest.length)
			throw Error(
				"Use one title per line, optionally followed by | and short keywords.",
			);
		const key = title.normalize("NFKC").toLowerCase();
		if (seen.has(key))
			throw Error(
				`Duplicate title: ${title}. Edit the shelf to distinguish editions.`,
			);
		seen.add(key);
		return { title, tags };
	});
}
const stop = new Set(
	"a an of the to in with on and or by for at from is und im von der die das ein eine".split(
		" ",
	),
);
function words(book: Book) {
	return [
		...new Set(
			`${book.title} ${book.tags}`
				.toLowerCase()
				.normalize("NFKC")
				.match(/[\p{L}\d]{2,}/gu) ?? [],
		),
	].filter((w) => !stop.has(w));
}
export function nextBook(books: Book[], start: number, omit: Set<number>) {
	if (!books[start]) throw Error("Choose a starting title.");
	const docs = books.map(words),
		df = new Map<string, number>();
	for (const doc of docs) for (const w of doc) df.set(w, (df.get(w) ?? 0) + 1);
	const idf = (w: string) =>
		1 + Math.log((books.length + 1) / (1 + (df.get(w) ?? 0)));
	const mag = (doc: string[]) =>
		Math.sqrt(doc.reduce((s, w) => s + idf(w) ** 2, 0));
	const origin = docs[start];
	const opts = docs
		.flatMap((doc, i) => {
			if (i === start || omit.has(i)) return [];
			const shared = doc
				.filter((w) => origin.includes(w))
				.sort((a, b) => idf(b) - idf(a));
			return [
				{
					i,
					shared,
					score:
						shared.reduce((s, w) => s + idf(w) ** 2, 0) /
						(mag(origin) * mag(doc) || 1),
					order: (i - start + books.length) % books.length,
				},
			];
		})
		.sort((a, b) => b.score - a.score || a.order - b.order);
	if (!opts.length) throw Error("No unread candidate remains on this shelf.");
	const first = opts[0];
	return {
		book: books[first.i],
		reason: first.shared.length
			? `Shared words on your shelf: ${first.shared.slice(0, 4).join(", ")}.`
			: "No matching keywords. This is the next available title in your shelf order, not a thematic claim.",
	};
}
export function bookmark(from: Book, next: ReturnType<typeof nextBook>) {
	const esc = (s: string) =>
		s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
	function lines(text: string, max: number) {
		const out: string[] = [];
		let s = "";
		for (const w of text.match(/.{1,24}(?:\s+|$)|\S{1,24}/gu) ?? [text]) {
			for (const t of w.trim().split(/\s+/)) {
				if (s.length + t.length + 1 > max && s) {
					out.push(s);
					s = "";
				}
				s += (s ? " " : "") + t;
			}
		}
		if (s) out.push(s);
		return out;
	}
	let y = 95;
	function block(s: string, size: number) {
		return lines(s, size > 15 ? 19 : 28)
			.map((l) => {
				const line = `<text x="18" y="${y}" font-family="Georgia,serif" font-size="${size}" fill="#442d31">${esc(l)}</text>`;
				y += size * 1.35;
				return line;
			})
			.join("");
	}
	const content = block("After reading", 12) + block(from.title, 18);
	y += 22;
	const nextContent =
		block("From the same shelf", 12) + block(next.book.title, 20);
	y += 20;
	const why = block(next.reason, 13);
	const height = Math.max(540, Math.ceil(y + 24));
	return `<svg xmlns="http://www.w3.org/2000/svg" width="60mm" height="${height / 3.5}mm" viewBox="0 0 210 ${height}"><rect width="210" height="${height}" fill="#f3e8cd"/><rect width="12" height="${height}" fill="#963d4b"/><text x="18" y="46" font-family="Georgia,serif" font-size="26">Shelfmark</text>${content}${nextContent}${why}</svg>`;
}

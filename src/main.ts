import { bookmark, example, nextBook, shelf, type Book } from "./books";
import "./style.css";
const el = <T extends HTMLElement>(id: string) =>
		document.getElementById(id) as T,
	msg = (s: string) => {
		el("status").textContent = s;
	};
let books: Book[] = [],
	svg = "";
function clear() {
	svg = "";
	el("slip").textContent = "Your bookmark appears here.";
	el<HTMLButtonElement>("save").disabled = true;
	el<HTMLButtonElement>("print").disabled = true;
}
function make() {
	clear();
	try {
		const i = +el<HTMLSelectElement>("start").value,
			omit = new Set(
				[...el("read").querySelectorAll<HTMLInputElement>("input:checked")].map(
					(b) => +b.value,
				),
			);
		const n = nextBook(books, i, omit);
		svg = bookmark(books[i], n);
		const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
		el("slip").replaceChildren(document.importNode(doc.documentElement, true));
		el<HTMLButtonElement>("save").disabled = false;
		el<HTMLButtonElement>("print").disabled = false;
		msg(`Selected from your confirmed shelf: ${n.book.title}`);
	} catch (e) {
		msg((e as Error).message);
	}
}
function confirm() {
	clear();
	el("pick").hidden = true;
	try {
		books = shelf(el<HTMLTextAreaElement>("titles").value);
		el("read").replaceChildren();
		el<HTMLSelectElement>("start").replaceChildren(
			...books.map((b, i) => new Option(b.title, String(i))),
		);
		books.forEach((b, i) => {
			const l = document.createElement("label"),
				c = document.createElement("input");
			c.type = "checkbox";
			c.value = String(i);
			l.append(c, b.title);
			el("read").append(l);
		});
		el("pick").hidden = false;
		msg(`${books.length} titles confirmed. Choose your starting book.`);
	} catch (e) {
		msg((e as Error).message);
	}
}
el("confirm").onclick = confirm;
el("make").onclick = make;
el("titles").oninput = () => {
	clear();
	el("pick").hidden = true;
};
el("pick").onchange = clear;
el("example").onclick = () => {
	el<HTMLTextAreaElement>("titles").value = example;
	confirm();
	make();
};
el("recognize").onclick = async () => {
	const f = el<HTMLInputElement>("photo").files?.[0];
	if (!f || f.size > 15e6) {
		msg("Choose a photo under 15 MB.");
		return;
	}
	const button = el<HTMLButtonElement>("recognize");
	button.disabled = true;
	let worker:
		| Awaited<ReturnType<typeof import("tesseract.js").createWorker>>
		| undefined;
	try {
		msg("Preparing local English OCR…");
		const im = await createImageBitmap(f),
			a = +el<HTMLSelectElement>("angle").value,
			c = document.createElement("canvas"),
			s = Math.min(1, 2200 / Math.max(im.width, im.height));
		c.width = Math.round((a ? im.height : im.width) * s);
		c.height = Math.round((a ? im.width : im.height) * s);
		const g = c.getContext("2d")!;
		g.translate(c.width / 2, c.height / 2);
		g.rotate((a * Math.PI) / 180);
		g.drawImage(
			im,
			(-im.width * s) / 2,
			(-im.height * s) / 2,
			im.width * s,
			im.height * s,
		);
		im.close();
		const { createWorker, OEM, PSM } = await import("tesseract.js"),
			base = new URL("./ocr/", document.baseURI).href;
		worker = await createWorker("eng", OEM.LSTM_ONLY, {
			workerPath: base + "worker.min.js",
			corePath: base + "tesseract-core-lstm.wasm.js",
			langPath: base,
			workerBlobURL: false,
			logger: (v) => {
				if (v.status === "recognizing text")
					msg(`Reading spines locally: ${Math.round(v.progress * 100)}%`);
			},
		});
		await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
		const { data } = await worker.recognize(c);
		if (!data.text.trim())
			throw Error(
				"No readable text. Rotate, crop, or type the titles manually.",
			);
		el<HTMLTextAreaElement>("titles").value = data.text.trim();
		clear();
		el("pick").hidden = true;
		msg(
			"OCR draft ready. Correct errors and split or merge lines before confirming.",
		);
	} catch (e) {
		msg((e as Error).message);
	} finally {
		if (worker) await worker.terminate();
		button.disabled = false;
	}
};
el("save").onclick = () => {
	if (!svg) return;
	const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })),
		a = document.createElement("a");
	a.href = u;
	a.download = "shelfmark.svg";
	a.click();
	setTimeout(() => URL.revokeObjectURL(u), 1500);
};
el("print").onclick = () => window.print();

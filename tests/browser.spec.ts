import { test, expect } from "@playwright/test";
test("real local OCR, human correction, on-shelf match and printable output", async ({
	page,
}) => {
	test.setTimeout(80000);
	await page.goto("/");
	const png = await page.evaluate(() => {
		const c = document.createElement("canvas");
		c.width = 850;
		c.height = 240;
		const g = c.getContext("2d")!;
		g.fillStyle = "white";
		g.fillRect(0, 0, 850, 240);
		g.fillStyle = "black";
		g.font = "46px sans-serif";
		g.fillText("GARDEN NOTES", 35, 85);
		g.fillText("GARDEN WALKS", 35, 180);
		return c.toDataURL().split(",")[1];
	});
	await page
		.locator("#photo")
		.setInputFiles({
			name: "my-shelf.png",
			mimeType: "image/png",
			buffer: Buffer.from(png, "base64"),
		});
	await page.locator("#recognize").click();
	await expect(page.locator("#titles")).toHaveValue(/GARDEN/i, {
		timeout: 65000,
	});
	await page
		.locator("#titles")
		.fill("Garden Notes | plants\nGarden Walks | plants\nWater Clocks | time");
	await page.locator("#confirm").click();
	await page.locator("#make").click();
	await expect(page.locator("#slip")).toContainText("Garden Walks");
	const dl = page.waitForEvent("download");
	await page.locator("#save").click();
	expect((await dl).suggestedFilename()).toBe("shelfmark.svg");
});

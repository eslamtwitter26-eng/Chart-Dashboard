import assert from "node:assert/strict";
import test from "node:test";
import { simpleParser } from "mailparser";
import {
  EnterWithAllowlistedEmailBody,
  GetPaxgKlinesQueryParams,
  TranslateDailyAnalysisBody,
} from "@workspace/api-zod";

test("upgraded MIME parser still loads Nodemailer and parses encoded report emails", async () => {
  const parsed = await simpleParser([
    'From: "Trading Central" <reports@example.com>',
    "To: reader@example.com",
    "Subject: =?UTF-8?B?R29sZCByZXBvcnQ=?=",
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="utf-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from("<p>Gold pivot: 2600</p>").toString("base64"),
  ].join("\r\n"));
  assert.equal(parsed.subject, "Gold report");
  assert.equal(parsed.from.value[0].address, "reports@example.com");
  assert.match(parsed.html, /Gold pivot: 2600/);
});

test("Zod 4 generated queries preserve coercion, defaults, enums and bounds", () => {
  assert.deepEqual(GetPaxgKlinesQueryParams.parse({ interval: "1h" }), {
    interval: "1h",
    limit: 1000,
  });
  assert.deepEqual(GetPaxgKlinesQueryParams.parse({
    interval: "1h", limit: "10", startTime: "1000",
  }), { interval: "1h", limit: 10, startTime: 1000 });
  for (const input of [
    { interval: "invalid" },
    { interval: "1h", limit: 0 },
    { interval: "1h", limit: 1001 },
    { interval: "1h", limit: 1.5 },
    { interval: "1h", startTime: -1 },
  ]) {
    assert.equal(GetPaxgKlinesQueryParams.safeParse(input).success, false);
  }
});

test("Zod 4 generated email validation accepts normal addresses and rejects invalid input", () => {
  assert.equal(EnterWithAllowlistedEmailBody.safeParse({ email: "reader@example.com" }).success, true);
  for (const email of ["not-an-email", "reader@", `${"a".repeat(255)}@example.com`]) {
    assert.equal(EnterWithAllowlistedEmailBody.safeParse({ email }).success, false);
  }
});

test("Zod 4 preserves the report card collection limit", () => {
  const card = {
    id: "gold", assetName: "Gold", timeframe: "30 MIN", pivot: "2600",
    watchText: "", preference: "", alternative: "", comment: "", direction: "bullish",
  };
  const report = { subject: "Gold report", session: "European", cards: Array(20).fill(card) };
  assert.equal(TranslateDailyAnalysisBody.safeParse(report).success, true);
  assert.equal(TranslateDailyAnalysisBody.safeParse({ ...report, cards: Array(21).fill(card) }).success, false);
});

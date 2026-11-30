import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialCake,
  validateStep,
  validatePhoto,
  requestMessage,
  whatsappLink,
} from "../src/model.ts";
test("steps require a real selection and a valid non-past calendar date", () => {
  assert.ok(validateStep(initialCake, 0));
  assert.equal(validateStep({ ...initialCake, occasion: "Compleanno" }, 0), "");
  assert.ok(
    validateStep({ ...initialCake, date: "2027-02-30" }, 3, "2026-11-30"),
  );
  assert.ok(
    validateStep({ ...initialCake, date: "2026-11-29" }, 3, "2026-11-30"),
  );
  assert.equal(
    validateStep({ ...initialCake, date: "2026-12-20" }, 3, "2026-11-30"),
    "",
  );
  assert.ok(
    validateStep(
      { ...initialCake, date: "2026-12-20", writing: "x".repeat(41) },
      3,
      "2026-11-30",
    ),
  );
});
test("reference pictures enforce limits and accepted image types", () => {
  assert.equal(validatePhoto({ type: "image/webp", size: 15000 }, 2), "");
  assert.ok(validatePhoto({ type: "image/webp", size: 15000 }, 3));
  assert.ok(validatePhoto({ type: "image/svg+xml", size: 15000 }, 0));
  assert.ok(validatePhoto({ type: "image/png", size: 9 * 1024 * 1024 }, 0));
});
test("WhatsApp preserves special characters and discloses manual attachments and unconfirmed order", () => {
  const c = {
    ...initialCake,
    occasion: "Compleanno",
    writing: "Ciao & auguri 🎂",
    date: "2026-12-20",
  };
  const text = requestMessage(c, 2);
  assert.match(text, /da allegare manualmente/);
  assert.match(text, /non conferma un ordine/);
  assert.equal(new URL(whatsappLink(c, 2)).searchParams.get("text"), text);
  assert.equal(new URL(whatsappLink(c, 2)).pathname, "/393886297737");
});

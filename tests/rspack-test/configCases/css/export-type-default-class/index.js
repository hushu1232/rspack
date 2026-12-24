import textDefault, { foo, composedLocal } from "./text.module.css";
import * as textNs from "./text.module.css";
import concatTextDefault, { baz } from "./text-concat.module.css";
import sheetDefault, { bar } from "./sheet.module.css";
import * as sheetNs from "./sheet.module.css";
import { importedTextDefault, fromText } from "./consumer.module.css";

it("should keep JS default as stylesheet text or CSSStyleSheet with a .default class", () => {
  expect(typeof textDefault).toBe("string");
  expect(textDefault).toContain("color: red");
  expect(textDefault).toContain(`.${foo} {`);
  expect(textNs.default).toBe(textDefault);
  expect(textDefault).toContain(`.${composedLocal.split(" ")[1]} {`);

  expect(typeof concatTextDefault).toBe("string");
  expect(concatTextDefault).toContain("color: purple");
  expect(concatTextDefault).toContain(`.${baz} {`);

  expect(sheetDefault).toBeInstanceOf(CSSStyleSheet);
  expect(sheetNs.default).toBe(sheetDefault);
  expect(
    Array.from(sheetDefault.cssRules).some((r) => r.selectorText === `.${bar}`),
  ).toBe(true);
});

it("should resolve cross-module ICSS imports of default to the .default class name", () => {
  expect(importedTextDefault).not.toContain("color: red");
  expect(textDefault).toContain(`.${importedTextDefault} {`);
  expect(fromText.split(" ")[1]).toBe(importedTextDefault);
});

it("should exercise module concatenation in the concatenated config", () => {
  const stats = __STATS__.children
    ? __STATS__.children[__STATS_I__]
    : __STATS__;
  const concatenatedNames = stats.modules
    .flatMap((m) => m.modules ?? [])
    .map((m) => m.name ?? "");
  for (const name of ["text-concat.module.css", "sheet.module.css"]) {
    expect(concatenatedNames.some((n) => n.includes(name))).toBe(
      __STATS_I__ === 1,
    );
  }
});

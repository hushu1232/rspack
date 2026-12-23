import { first, second } from "./main.module.css";
import { cycleA } from "./cycle-a.module.css";
import { cycleB } from "./cycle-b.module.css";
import { cycleRevB } from "./cycle-rev-b.module.css";
import { cycleRevA } from "./cycle-rev-a.module.css";
import { cycleOnlyA } from "./cycle-only-a.module.css";

it("should inject composed and ICSS-imported styles in cascade order before the importer", () => {
  expect(first).toBe("first y js-token");
  expect(second).toBe("second x y first y js-token");
  expect(globalThis.__styleComposesJsEval).toBe(1);

  const styles = Array.from(document.getElementsByTagName("style")).map(
    style => style.textContent
  );

  const importedMatches = styles.filter(css => css.includes("color: purple"));
  const xMatches = styles.filter(css => css.includes("color: red"));
  const yMatches = styles.filter(css => css.includes("color: blue"));
  const varsMatches = styles.filter(css => css.includes("rgb(1, 2, 3)"));
  const mainMatches = styles.filter(css => css.includes("color: green"));

  expect(importedMatches).toHaveLength(1);
  expect(xMatches).toHaveLength(1);
  expect(yMatches).toHaveLength(1);
  expect(varsMatches).toHaveLength(1);
  expect(mainMatches).toHaveLength(1);

  const importedIndex = styles.findIndex(css => css.includes("color: purple"));
  const xIndex = styles.findIndex(css => css.includes("color: red"));
  const yIndex = styles.findIndex(css => css.includes("color: blue"));
  const varsIndex = styles.findIndex(css => css.includes("rgb(1, 2, 3)"));
  const mainIndex = styles.findIndex(css => css.includes("color: green"));

  expect(importedIndex).toBeLessThan(xIndex);
  expect(xIndex).toBeLessThan(yIndex);
  expect(yIndex).toBeLessThan(mainIndex);
  expect(varsIndex).toBeLessThan(mainIndex);
});

it("should preserve composed exports across two-file var/composes cycles", () => {
  expect(cycleA).toBe("cycleA");
  expect(cycleB).toBe("cycleB cycleA");
  expect(cycleRevA).toBe("cycleRevA");
  expect(cycleRevB).toBe("cycleRevB cycleRevA");
  expect(cycleOnlyA).toBe("cycleOnlyA");

  const styles = Array.from(document.getElementsByTagName("style")).map(
    style => style.textContent
  );

  expect(styles.filter(css => css.includes("--cycle-accent"))).toHaveLength(2);
  expect(styles.filter(css => css.includes("rgb(4, 5, 6)"))).toHaveLength(1);
  expect(styles.filter(css => css.includes("--cycle-rev-accent"))).toHaveLength(
    2
  );
  expect(styles.filter(css => css.includes("rgb(7, 8, 9)"))).toHaveLength(1);

  const cycleAIndex = styles.findIndex(css =>
    css.includes("var(--cycle-accent)")
  );
  const cycleBIndex = styles.findIndex(css => css.includes("rgb(4, 5, 6)"));
  expect(cycleBIndex).toBeGreaterThanOrEqual(0);
  expect(cycleBIndex).toBeLessThan(cycleAIndex);

  const cycleRevAIndex = styles.findIndex(css =>
    css.includes("var(--cycle-rev-accent)")
  );
  const cycleRevBIndex = styles.findIndex(css => css.includes("rgb(7, 8, 9)"));
  expect(cycleRevAIndex).toBeGreaterThanOrEqual(0);
  expect(cycleRevAIndex).toBeLessThan(cycleRevBIndex);

  expect(styles.filter(css => css.includes("rgb(10, 11, 12)"))).toHaveLength(1);
});

import assert from "node:assert/strict";
import test from "node:test";
import {
  badgeFor,
  buildShareText,
  cartCount,
  cartLines,
  formatSeconds,
  independentRatio,
  linesTotal,
  missingItems,
  missingMessage,
  requirementMet,
  stepNumber,
} from "../src/lib/engine.ts";
import type { MenuItem } from "../src/lib/kiosk-data.ts";

const items: MenuItem[] = [
  { id: "kimchi", name: "김치찌개", desc: "얼큰한 김치찌개", price: 8000, emoji: "🍲", category: "meal" },
  { id: "rice", name: "공기밥", desc: "흰 쌀밥", price: 1000, emoji: "🍚", category: "extra" },
];

test("formatSeconds는 초와 분을 한국어로 읽는다", () => {
  assert.equal(formatSeconds(0), "0초");
  assert.equal(formatSeconds(47), "47초");
  assert.equal(formatSeconds(59.6), "1분");
  assert.equal(formatSeconds(60), "1분");
  assert.equal(formatSeconds(75), "1분 15초");
  assert.equal(formatSeconds(-3), "0초");
});

test("badgeFor는 힌트와 실수에 따라 세 단계 배지를 준다", () => {
  assert.equal(badgeFor(0, 0).tier, "gold");
  assert.equal(badgeFor(1, 1).tier, "silver");
  assert.equal(badgeFor(2, 0).tier, "silver");
  assert.equal(badgeFor(2, 1).tier, "bronze");
  assert.equal(badgeFor(0, 0).label, "혼자서 척척!");
});

test("independentRatio는 도움 없이 지나온 단계 비율을 계산한다", () => {
  assert.equal(independentRatio(6, 0, 0), 100);
  assert.equal(independentRatio(6, 1, 0), 83);
  assert.equal(independentRatio(6, 3, 3), 0);
  assert.equal(independentRatio(0, 5, 5), 100);
});

test("cartLines는 담은 수량과 메뉴를 영수증 줄로 바꾼다", () => {
  const lines = cartLines({ kimchi: 1, rice: 2 }, items);
  assert.deepEqual(lines, [
    { name: "김치찌개", qty: 1, price: 8000 },
    { name: "공기밥", qty: 2, price: 1000 },
  ]);
  assert.deepEqual(cartLines({ kimchi: 0, unknown: 3 }, items), []);
  assert.equal(linesTotal(lines), 10000);
});

test("cartCount는 담긴 그릇 수를 센다", () => {
  assert.equal(cartCount({}), 0);
  assert.equal(cartCount({ kimchi: 1, rice: 2 }), 3);
  assert.equal(cartCount({ kimchi: 0 }), 0);
});

test("requirementMet와 missingItems는 미션 수량을 확인한다", () => {
  const require = { kimchi: 1, rice: 1 };
  assert.equal(requirementMet({ kimchi: 1, rice: 1 }, require), true);
  assert.equal(requirementMet({ kimchi: 1 }, require), false);
  assert.equal(requirementMet({ kimchi: 2, rice: 3 }, require), true);
  assert.deepEqual(missingItems({ kimchi: 1 }, require), ["rice"]);
  assert.deepEqual(missingItems({}, require), ["kimchi", "rice"]);
  assert.equal(requirementMet({}, undefined), false);
  assert.equal(requirementMet({ anything: 1 }, undefined), true);
});

test("missingMessage는 아직 담지 않은 메뉴를 사람 말로 알려 준다", () => {
  const require = { kimchi: 1, rice: 2 };
  assert.equal(missingMessage({}, require, items), "김치찌개 1개, 공기밥 2개가 더 필요해요. 메뉴를 눌러 담아 주세요.");
  assert.equal(missingMessage({ kimchi: 1 }, require, items), "공기밥 2개가 더 필요해요. 메뉴를 눌러 담아 주세요.");
  assert.equal(missingMessage({ kimchi: 1, rice: 2 }, require, items), "");
});

test("buildShareText는 미션 결과를 가족에게 보낼 문구로 만든다", () => {
  const text = buildShareText({
    mode: "mission",
    kiosk: { name: "커피 전문점", mission: "시원한 아메리카노 1잔 포장 주문하기" },
    seconds: 47,
    hintsUsed: 0,
    wrongTaps: 0,
    steps: 6,
  });
  assert.match(text, /키오스크 연습실/);
  assert.match(text, /시원한 아메리카노 1잔 포장 주문하기/);
  assert.match(text, /47초/);
  assert.match(text, /100%/);
  assert.match(text, /혼자서 척척/);
  assert.match(text, /kiosk-practice-nu\.vercel\.app/);

  const free = buildShareText({
    mode: "free",
    kiosk: { name: "버거 가게", mission: "불고기버거 세트 매장에서 먹기" },
    seconds: 72,
    hintsUsed: 0,
    wrongTaps: 0,
    steps: 8,
  });
  assert.match(free, /자유 연습/);
  assert.match(free, /1분 12초/);
  assert.doesNotMatch(free, /힌트/);
});

test("stepNumber는 1부터 전체 단계 사이로 제한된다", () => {
  assert.equal(stepNumber(0, 7), 1);
  assert.equal(stepNumber(3, 7), 4);
  assert.equal(stepNumber(9, 7), 7);
});

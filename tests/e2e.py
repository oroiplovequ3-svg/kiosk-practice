"""키오스크 연습실 v2 — 실제 매장 UI 개편 검증 (Playwright, 390x844).

사용:
  python3 tests/e2e.py [BASE_URL] [SHOT_DIR]
"""
import sys
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3210"
SHOT_DIR = sys.argv[2] if len(sys.argv) > 2 else "../downloads"

errors = []
console_errors = []

INIT = """
window.__spoken = [];
try {
  if (!window.SpeechSynthesisUtterance) {
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  }
  const synth = window.speechSynthesis || {};
  synth.speak = (u) => window.__spoken.push(u.text);
  synth.cancel = () => {};
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
} catch (e) {}
"""


def track(page):
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))


def step(name):
    print(f"  · {name}")


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page = ctx.new_page()
        page.add_init_script(INIT)
        track(page)
        page.goto(BASE, wait_until="networkidle")

        # ── 홈 ──
        expect(page.get_by_role("heading", name="키오스크 연습실")).to_be_visible()
        for kid in ("cafe", "burger", "bunsik"):
            expect(page.get_by_test_id(f"start-{kid}")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-home-390.png", full_page=True)
        step("홈: 제목·3개 업종 카드 확인")

        # ══ ① 저가커피형 ══
        page.get_by_test_id("start-cafe").click()
        expect(page.get_by_text("매장에서 드시나요, 포장하시나요?")).to_be_visible()
        expect(page.get_by_test_id("kiosk-frame")).to_be_visible()
        spoken = page.evaluate("window.__spoken")
        assert any("포장" in t for t in spoken), f"TTS 안내가 호출되지 않음: {spoken}"
        step("커피: 키오스크 프레임 + 첫 화면 TTS 안내 확인")

        # 소리 끄기 → 다음 화면은 읽지 않음
        before = page.evaluate("window.__spoken.length")
        page.get_by_test_id("sound-toggle").click()
        page.get_by_test_id("choice-takeout").click()
        page.wait_for_timeout(300)
        after = page.evaluate("window.__spoken.length")
        assert after == before, "소리를 껐는데 TTS가 호출됨"
        page.get_by_test_id("sound-toggle").click()
        # 나가기 확인창
        page.get_by_test_id("exit-btn").click()
        expect(page.get_by_text("연습을 그만할까요?")).to_be_visible()
        page.get_by_test_id("keep-practicing").click()
        step("커피: 소리 끄기 → TTS 중단 / 나가기 확인창 동작")

        # 틀린 선택 → 안내 문구 + 단계 유지 (포장 화면에서 '메뉴 더 담기' 없음 → 첫 화면 재진입)
        page.get_by_test_id("exit-btn").click()
        page.get_by_test_id("confirm-exit").click()
        page.get_by_test_id("start-cafe").click()
        page.get_by_test_id("choice-store").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("포장")
        expect(page.get_by_text("매장에서 드시나요, 포장하시나요?")).to_be_visible()
        step("커피: 오답 → 다정한 안내, 단계 유지")

        # 4초 방치 → 자동 힌트 + 정답 버튼 노란 테두리
        page.wait_for_timeout(4500)
        hint_cls = page.get_by_test_id("choice-takeout").get_attribute("class") or ""
        assert "hint-ring" in hint_cls, "정답 버튼에 노란 힌트 테두리가 없음"
        step("커피: 4초 방치 → 힌트 문구 + 노란 테두리")

        page.get_by_test_id("choice-takeout").click()
        expect(page.get_by_test_id("tab-ice")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-cafe-390.png")
        step("커피: 매장/포장 → 메뉴 그리드(탭·3열 카드·하단 바)")

        # 다른 탭으로 이동했다가 힌트로 되돌아오기
        page.get_by_test_id("tab-dessert").click()
        expect(page.get_by_test_id("tile-cafe-croissant")).to_be_visible()
        page.get_by_test_id("tab-rec").click()
        page.get_by_test_id("tile-cafe-hot-americano").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("시원한")
        step("커피: 탭 이동 / 핫 아메리카노 오답 안내")

        page.get_by_test_id("tile-cafe-ice-americano").click()
        expect(page.get_by_text("추가 선택")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-cafe-option-390.png")
        page.get_by_test_id("choice-skip-option").click()
        expect(page.get_by_test_id("cart-total")).to_have_text("1,500원")
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-cafe-cart-390.png")
        page.get_by_test_id("choice-pay").click()
        expect(page.get_by_text("적립하시겠어요?")).to_be_visible()
        page.get_by_test_id("choice-skip-point").click()
        expect(page.get_by_text("결제할 금액")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-cafe-pay-390.png")
        page.get_by_test_id("card-insert").click()
        expect(page.get_by_test_id("done-screen")).to_be_visible()
        expect(page.get_by_test_id("ticket-number")).to_have_text("12")
        expect(page.get_by_test_id("result-title")).to_contain_text("혼자서")
        page.get_by_test_id("share-btn").click()
        expect(page.get_by_test_id("share-state")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-cafe-done-390.png", full_page=True)
        step("커피: 옵션→장바구니→포인트→카드→영수증·번호표 완주")

        # ══ ② 버거형 ══
        page.get_by_test_id("home-btn").click()
        page.get_by_test_id("start-burger").click()
        expect(page.get_by_text("어디에서 드시나요?")).to_be_visible()
        page.get_by_test_id("choice-store").click()
        expect(page.get_by_test_id("tab-set")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-burger-390.png")
        step("버거: 매장식사/포장 → 좌측 사이드바 + 2열 그리드")

        page.get_by_test_id("tile-burger-bulgogi").click()
        expect(page.get_by_text("어떻게 드릴까요?")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-burger-set-390.png")
        page.get_by_test_id("choice-set").click()
        expect(page.get_by_text("사이드를 골라 주세요")).to_be_visible()
        page.get_by_test_id("choice-cheesestick-side").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("감자튀김")
        page.get_by_test_id("choice-fries").click()
        expect(page.get_by_text("음료를 골라 주세요")).to_be_visible()
        page.get_by_test_id("choice-cola").click()
        expect(page.get_by_text("치즈스틱 하나 더 드릴까요?")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-burger-upsell-390.png")
        page.get_by_test_id("choice-no-thanks").click()
        expect(page.get_by_test_id("cart-total")).to_have_text("7,900원")
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-burger-cart-390.png")
        page.get_by_test_id("choice-order-complete").click()
        page.get_by_test_id("card-insert").click()
        expect(page.get_by_test_id("ticket-number")).to_have_text("27")
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-burger-done-390.png", full_page=True)
        step("버거: 세트→사이드→음료→업셀링→주문내역→카드→번호표 완주")

        # ══ ③ 동네 식당·분식형 ══
        page.get_by_test_id("home-btn").click()
        page.get_by_test_id("start-bunsik").click()
        expect(page.get_by_test_id("tab-extra")).to_be_visible()
        # 미션 미충족 상태에서 결제 → 안내
        page.get_by_test_id("menu-cta").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("김치찌개")
        step("분식: 담기 전 결제 → 무엇이 더 필요한지 안내")

        page.get_by_test_id("tile-bunsik-kimchi").click()
        page.get_by_test_id("qty-plus-bunsik-kimchi").click()
        page.get_by_test_id("qty-minus-bunsik-kimchi").click()
        page.get_by_test_id("tab-extra").click()
        page.get_by_test_id("tile-bunsik-rice").click()
        expect(page.get_by_text("2개 담김")).to_be_visible()
        page.wait_for_timeout(300)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-bunsik-390.png")
        page.get_by_test_id("menu-cta").click()
        expect(page.get_by_text("결제수단을 골라 주세요")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-bunsik-pay-390.png")
        page.get_by_test_id("choice-easy-pay").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("카드")
        page.get_by_test_id("choice-card").click()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-bunsik-card-390.png")
        page.get_by_test_id("card-insert").click()
        expect(page.get_by_test_id("ticket-number")).to_have_text("5")
        expect(page.get_by_test_id("cart-total")).to_have_text("9,000원")
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-bunsik-done-390.png", full_page=True)
        step("분식: 수량 조절→결제수단→카드→번호표 완주")

        # ══ 자유 연습 ══
        page.get_by_test_id("home-btn").click()
        page.get_by_test_id("mode-free").click()
        page.get_by_test_id("start-cafe").click()
        assert page.get_by_test_id("hint-btn").count() == 0, "자유 연습에서 힌트 버튼이 보임"
        for tid in ("choice-store", "tile-cafe-ice-latte", "choice-syrup",
                    "choice-more", "choice-point", "card-insert"):
            page.get_by_test_id(tid).click()
            page.wait_for_timeout(120)
        expect(page.get_by_test_id("result-title")).to_contain_text("끝까지")
        page.screenshot(path=f"{SHOT_DIR}/kiosk-v2-free-done-390.png", full_page=True)
        step("자유 연습: 미션 없이 임의 버튼으로 끝까지 진행")

        browser.close()


run()
print("콘솔 에러:", len(console_errors), console_errors[:5])
print("페이지 에러:", len(errors), errors[:5])
assert not errors, errors
assert not console_errors, console_errors
print("E2E OK")

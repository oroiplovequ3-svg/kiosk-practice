"""키오스크 연습실 3개 업종 완주 검증 (Playwright, 390x844)."""
import sys
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3210"
SHOT_DIR = sys.argv[2] if len(sys.argv) > 2 else "../downloads"

errors = []
console_errors = []


def track(page):
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))


def step(name):
    print(f"  · {name}")


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2).new_page()
        page.add_init_script(
            """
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
        )
        track(page)
        page.goto(BASE, wait_until="networkidle")

        # 홈 화면
        expect(page.get_by_role("heading", name="키오스크 연습실")).to_be_visible()
        for kid in ("cafe", "burger", "bunsik"):
            expect(page.get_by_test_id(f"start-{kid}")).to_be_visible()
        page.screenshot(path=f"{SHOT_DIR}/kiosk-home-390.png", full_page=True)
        step("홈 화면: 제목·3개 업종 카드 확인")

        # ── ① 저가커피형: 미션 완주 ──
        page.get_by_test_id("start-cafe").click()
        expect(page.get_by_text("드시고 가시나요, 포장하시나요?")).to_be_visible()
        spoken = page.evaluate("window.__spoken")
        assert any("포장" in t for t in spoken), f"TTS 안내가 호출되지 않음: {spoken}"
        step("커피: 첫 화면 TTS 안내 호출 확인")

        # 소리 끄기 → 다음 단계에서 읽지 않음
        spoken_before = page.evaluate("window.__spoken.length")
        page.get_by_test_id("sound-toggle").click()
        page.get_by_test_id("choice-takeout").click()
        page.wait_for_timeout(300)
        spoken_after = page.evaluate("window.__spoken.length")
        assert spoken_after == spoken_before, "소리를 껐는데 TTS가 호출됨"
        page.get_by_test_id("sound-toggle").click()
        page.get_by_test_id("exit-btn").click()
        page.get_by_test_id("confirm-exit").click()
        page.get_by_test_id("start-cafe").click()
        step("커피: 소리 끄기 → TTS 중단 확인")

        # 틀린 버튼: 매장 선택 → 부드러운 안내 + 단계 유지
        page.get_by_test_id("choice-store").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("포장")
        expect(page.get_by_text("드시고 가시나요, 포장하시나요?")).to_be_visible()
        step("커피: 오답 버튼 → 경고 대신 안내 문구, 단계 유지")

        # 4초 방치 → 자동 힌트
        page.wait_for_timeout(4600)
        expect(page.get_by_test_id("coach-note")).to_be_visible()
        hint_class = page.get_by_test_id("choice-takeout").get_attribute("class") or ""
        assert "animate-hintPulse" in hint_class, "정답 버튼에 힌트 테두리가 없음"
        step("커피: 4초 방치 → 힌트 문구 + 정답 버튼 노란 테두리")

        page.get_by_test_id("choice-takeout").click()
        page.wait_for_timeout(500)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-cafe-menu-390.png")
        page.get_by_test_id("menu-item-cafe-ice-americano").click()
        page.wait_for_timeout(500)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-cafe-popup-390.png")
        page.get_by_test_id("choice-skip-option").click()
        page.get_by_test_id("choice-order").click()
        page.get_by_test_id("choice-skip-point").click()
        expect(page.get_by_text("결제할 금액")).to_be_visible()
        page.wait_for_timeout(600)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-cafe-390.png")
        page.get_by_test_id("card-insert").click()

        expect(page.get_by_test_id("done-screen")).to_be_visible()
        expect(page.get_by_test_id("ticket-number")).to_have_text("12")
        expect(page.get_by_test_id("result-title")).to_contain_text("혼자서")
        page.get_by_test_id("share-btn").click()
        expect(page.get_by_test_id("share-state")).to_be_visible()
        page.wait_for_timeout(500)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-cafe-done-390.png", full_page=True)
        step("커피: 포장→아이스아메리카노→건너뛰기→주문→적립건너뛰기→카드→번호표 완료")

        # ── ② 버거형 ──
        page.get_by_test_id("home-btn").click()
        page.get_by_test_id("start-burger").click()
        page.get_by_test_id("choice-store").click()
        page.get_by_test_id("menu-item-bulgogi").click()
        page.get_by_test_id("choice-set").click()
        page.get_by_test_id("choice-fries").click()
        page.get_by_test_id("choice-cola").click()
        page.get_by_test_id("choice-no-thanks").click()
        page.get_by_test_id("choice-pay").click()
        page.get_by_test_id("card-insert").click()
        expect(page.get_by_test_id("ticket-number")).to_have_text("27")
        page.wait_for_timeout(500)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-burger-done-390.png", full_page=True)
        step("버거: 매장→불고기버거→세트→감자튀김→콜라→추가안함→결제→번호표 완료")

        # ── ③ 분식·식당형 (수량 조절) ──
        page.get_by_test_id("home-btn").click()
        page.get_by_test_id("start-bunsik").click()
        # 미션 미충족 상태에서 CTA → 안내, 단계 유지
        page.get_by_test_id("menu-cta").click()
        expect(page.get_by_test_id("coach-note")).to_contain_text("김치찌개")
        page.get_by_test_id("qty-plus-kimchi").click()
        page.get_by_test_id("qty-plus-kimchi").click()
        page.get_by_test_id("qty-minus-kimchi").click()
        page.get_by_test_id("tab-extra").click()
        page.get_by_test_id("qty-plus-rice").click()
        expect(page.get_by_text("담은 것 2개")).to_be_visible()
        page.wait_for_timeout(500)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-bunsik-cart-390.png", full_page=True)
        page.get_by_test_id("menu-cta").click()
        expect(page.get_by_test_id("cart-total")).to_have_text("9,000원")
        page.get_by_test_id("choice-order").click()
        page.get_by_test_id("choice-card").click()
        page.get_by_test_id("card-insert").click()
        expect(page.get_by_test_id("ticket-number")).to_have_text("5")
        page.wait_for_timeout(500)
        page.screenshot(path=f"{SHOT_DIR}/kiosk-bunsik-done-390.png", full_page=True)
        step("분식: 수량 +/− → 장바구니 9,000원 → 카드 → 번호표 완료")

        # ── 자유 연습 모드 ──
        page.get_by_test_id("home-btn").click()
        page.get_by_test_id("mode-free").click()
        page.get_by_test_id("start-cafe").click()
        expect(page.get_by_text("마음대로 눌러보세요")).to_be_visible()
        for tid in (
            "choice-store",
            "menu-item-cafe-latte",
            "choice-shot",
            "choice-more",
            "choice-coupon",
            "card-insert",
        ):
            page.get_by_test_id(tid).click()
        expect(page.get_by_test_id("result-title")).to_contain_text("끝까지")
        assert page.get_by_test_id("hint-btn").count() == 0, "자유 연습에서 힌트 버튼이 보임"
        page.screenshot(path=f"{SHOT_DIR}/kiosk-free-done-390.png", full_page=True)
        step("자유 연습: 미션 없이 임의 버튼으로 끝까지 진행")

        browser.close()


run()
print("콘솔 에러:", len(console_errors), console_errors[:5])
print("페이지 에러:", len(errors), errors[:5])
assert not errors, errors
assert not console_errors, console_errors
print("E2E OK")

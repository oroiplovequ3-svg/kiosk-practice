export type KioskId = "cafe" | "burger" | "bunsik";

export type ReceiptLine = { name: string; qty: number; price: number };

export type Category = { id: string; label: string };

export type Choice = {
  id: string;
  label: string;
  sub?: string;
  /** 가격 차액(추가 요금) */
  price?: number;
  /** 절대 가격 표기 (예: 7,900원) */
  priceText?: string;
  emoji?: string;
  isTarget?: boolean;
  wrong?: string;
  tone?: "primary" | "plain" | "cta" | "ghost" | "cancel";
  tag?: string;
  /** 세트 구성처럼 카드 안에 적는 한 줄 */
  include?: string;
};

export type MenuItem = {
  id: string;
  name: string;
  desc: string;
  price: number;
  emoji: string;
  category: string;
  badge?: string;
  isTarget?: boolean;
  wrong?: string;
  soldOut?: boolean;
};

type Base = {
  id: string;
  stepLabel: string;
  coach: string;
  hint: string;
};

export type Screen =
  | ({
      kind: "mode";
      question: string;
      choices: Choice[];
    } & Base)
  | ({
      kind: "menu";
      categories: Category[];
      items: MenuItem[];
      interaction: "tap" | "cart";
      requireQty?: Record<string, number>;
      cta?: string;
      columns?: 2 | 3;
    } & Base)
  | ({
      kind: "modal";
      title: string;
      subline?: string;
      body?: string;
      choices: Choice[];
      footer?: Choice[];
      variant?: "option" | "ask" | "cards" | "pay";
    } & Base)
  | ({
      kind: "cart";
      dynamic?: boolean;
      lines?: ReceiptLine[];
      total?: number;
      title?: string;
      choices: Choice[];
    } & Base)
  | ({
      kind: "card";
      amount?: number;
      dynamic?: boolean;
    } & Base)
  | ({
      kind: "done";
      ticketNumber: string;
      tableNote: string;
      lines?: ReceiptLine[];
      total?: number;
      dynamic?: boolean;
    } & Base);

export type Kiosk = {
  id: KioskId;
  name: string;
  style: string;
  emoji: string;
  mission: string;
  missionHelp: string;
  accent: "brand" | "warm" | "good";
  store: { brand: string; tagline: string; hours: string };
  screens: Screen[];
};

export const KIOSKS: Kiosk[] = [
  /* ───────────────────────── ① 저가커피형 ───────────────────────── */
  {
    id: "cafe",
    name: "커피 전문점",
    style: "저가 커피 매장",
    emoji: "☕",
    mission: "시원한 아메리카노 1잔 포장 주문하기",
    missionHelp: "포장으로 고르고, 아이스 아메리카노를 담아 결제해요.",
    accent: "brand",
    store: { brand: "COFFEE", tagline: "커피 전문점", hours: "오전 7시 ~ 밤 10시" },
    screens: [
      {
        kind: "mode",
        id: "cafe-mode",
        stepLabel: "매장·포장 고르기",
        coach: "화면 맨 위에서 어디서 드실지 물어봐요. 오늘은 들고 가는 포장이에요.",
        hint: "노란 '포장하기' 칸을 눌러요.",
        question: "매장에서 드시나요, 포장하시나요?",
        choices: [
          {
            id: "store",
            label: "매장에서 먹기",
            sub: "가게 안 테이블에서",
            emoji: "🍽️",
            wrong: "가게 안에서 먹는 버튼이에요. 오늘은 가지고 나가는 '포장'이에요.",
          },
          {
            id: "takeout",
            label: "포장하기",
            sub: "컵에 담아 들고 가요",
            emoji: "🥤",
            isTarget: true,
            tone: "primary",
          },
        ],
      },
      {
        kind: "menu",
        id: "cafe-menu",
        stepLabel: "메뉴 고르기",
        coach: "메뉴가 세 칸씩 빼곡히 나와 있어요. 시원한 아메리카노를 찾아 눌러요.",
        hint: "맨 앞 '추천'에 있는 'BEST' 아이스 아메리카노예요.",
        interaction: "tap",
        columns: 3,
        categories: [
          { id: "rec", label: "추천" },
          { id: "ice", label: "커피(ICE)" },
          { id: "hot", label: "커피(HOT)" },
          { id: "ade", label: "에이드/주스" },
          { id: "dessert", label: "디저트" },
        ],
        items: [
          {
            id: "cafe-ice-americano",
            name: "아이스 아메리카노",
            desc: "차가운 블랙커피 · ICE",
            price: 1500,
            emoji: "🧊",
            category: "rec",
            badge: "BEST",
            isTarget: true,
          },
          {
            id: "cafe-ice-latte",
            name: "아이스 카페라떼",
            desc: "우유를 넣은 시원한 커피",
            price: 2500,
            emoji: "🥛",
            category: "rec",
            badge: "인기",
            wrong: "우유가 들어간 라떼예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-grapefruit-ade",
            name: "자몽에이드",
            desc: "상큼한 과일 탄산",
            price: 3000,
            emoji: "🍊",
            category: "rec",
            wrong: "과일 에이드예요. 오늘은 커피를 찾고 있어요.",
          },
          {
            id: "cafe-cheesecake",
            name: "치즈케이크",
            desc: "부드러운 조각 케이크",
            price: 3500,
            emoji: "🍰",
            category: "rec",
            wrong: "디저트예요. 오늘은 마실 커피를 찾고 있어요.",
          },
          {
            id: "cafe-hot-americano",
            name: "핫 아메리카노",
            desc: "따뜻한 블랙커피 · HOT",
            price: 1500,
            emoji: "☕",
            category: "rec",
            wrong: "따뜻한 커피예요. 우리는 '시원한' 아메리카노를 찾고 있어요.",
          },
          {
            id: "cafe-strawberry-latte",
            name: "딸기라떼",
            desc: "달콤한 딸기 우유",
            price: 3500,
            emoji: "🍓",
            category: "rec",
            wrong: "딸기 우유 음료예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-einspanner",
            name: "아인슈페너",
            desc: "크림을 올린 커피",
            price: 3800,
            emoji: "☕",
            category: "rec",
            wrong: "크림을 올린 커피예요. 오늘은 아이스 아메리카노를 연습해요.",
          },
          {
            id: "cafe-matcha-latte",
            name: "녹차라떼",
            desc: "진한 녹차 우유",
            price: 3500,
            emoji: "🍵",
            category: "rec",
            wrong: "녹차 라떼예요. 오늘은 커피를 찾고 있어요.",
          },
          {
            id: "cafe-yuja-tea",
            name: "유자차",
            desc: "따뜻한 유자 차",
            price: 3000,
            emoji: "🍋",
            category: "rec",
            wrong: "유자 차예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-vanilla-latte",
            name: "바닐라라떼",
            desc: "달콤한 우유 커피",
            price: 3000,
            emoji: "🍦",
            category: "ice",
            wrong: "달콤한 라떼예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-dolce-latte",
            name: "돌체라떼",
            desc: "진한 연유 우유 커피",
            price: 3500,
            emoji: "🍮",
            category: "ice",
            wrong: "연유 라떼예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-caramel",
            name: "카라멜마끼야또",
            desc: "카라멜을 올린 라떼",
            price: 3500,
            emoji: "🍯",
            category: "ice",
            wrong: "카라멜 라떼예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-coldbrew",
            name: "콜드브루",
            desc: "차갑게 내린 진한 커피",
            price: 3000,
            emoji: "🧋",
            category: "ice",
            wrong: "차갑게 내린 커피지만, 오늘은 아이스 아메리카노예요.",
          },
          {
            id: "cafe-ice-choco",
            name: "아이스 초코",
            desc: "달콤한 차가운 초코",
            price: 3500,
            emoji: "🍫",
            category: "ice",
            wrong: "초코 음료예요. 오늘은 커피를 찾고 있어요.",
          },
          {
            id: "cafe-ice-mocha",
            name: "아이스 카페모카",
            desc: "초코를 넣은 커피",
            price: 3800,
            emoji: "☕",
            category: "ice",
            wrong: "초코가 들어간 커피예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-hot-latte",
            name: "핫 카페라떼",
            desc: "따뜻한 우유 커피",
            price: 2500,
            emoji: "🍵",
            category: "hot",
            wrong: "따뜻한 라떼예요. 오늘은 시원한 아메리카노를 찾아요.",
          },
          {
            id: "cafe-capuccino",
            name: "카푸치노",
            desc: "거품을 올린 따뜻한 커피",
            price: 3000,
            emoji: "☕",
            category: "hot",
            wrong: "따뜻한 커피예요. 오늘은 시원한 아메리카노를 찾아요.",
          },
          {
            id: "cafe-hot-vanilla",
            name: "핫 바닐라라떼",
            desc: "따뜻하고 달콤한 라떼",
            price: 3000,
            emoji: "🍦",
            category: "hot",
            wrong: "따뜻한 라떼예요. 오늘은 시원한 아메리카노를 찾아요.",
          },
          {
            id: "cafe-hot-choco",
            name: "핫 초코",
            desc: "따뜻한 초콜릿 음료",
            price: 3500,
            emoji: "🍫",
            category: "hot",
            wrong: "초코 음료예요. 오늘은 커피를 찾고 있어요.",
          },
          {
            id: "cafe-hot-mocha",
            name: "핫 카페모카",
            desc: "따뜻한 초코 커피",
            price: 3800,
            emoji: "☕",
            category: "hot",
            wrong: "따뜻한 모카예요. 오늘은 시원한 아메리카노예요.",
          },
          {
            id: "cafe-decaf",
            name: "디카페인 아메리카노",
            desc: "카페인을 뺀 커피",
            price: 2000,
            emoji: "🌙",
            category: "hot",
            wrong: "카페인을 뺀 커피예요. 오늘은 보통 아이스 아메리카노예요.",
          },
          {
            id: "cafe-lemon-ade",
            name: "레몬에이드",
            desc: "상큼한 레몬 탄산",
            price: 3000,
            emoji: "🍋",
            category: "ade",
            wrong: "레몬 탄산음료예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-green-grape-ade",
            name: "청포도에이드",
            desc: "달콤한 청포도 탄산",
            price: 3000,
            emoji: "🍇",
            category: "ade",
            wrong: "청포도 탄산음료예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-peach-tea",
            name: "복숭아 아이스티",
            desc: "달콤한 복숭아 차",
            price: 2800,
            emoji: "🍑",
            category: "ade",
            wrong: "복숭아 차예요. 오늘은 커피를 찾고 있어요.",
          },
          {
            id: "cafe-strawberry-juice",
            name: "딸기주스",
            desc: "생딸기 주스",
            price: 3500,
            emoji: "🍓",
            category: "ade",
            wrong: "주스예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-orange-juice",
            name: "오렌지주스",
            desc: "오렌지 과즙 음료",
            price: 3500,
            emoji: "🍊",
            category: "ade",
            wrong: "주스예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-milk",
            name: "우유",
            desc: "시원한 흰 우유",
            price: 1500,
            emoji: "🥛",
            category: "ade",
            wrong: "우유예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-croissant",
            name: "크루아상",
            desc: "겹겹이 구운 빵",
            price: 3000,
            emoji: "🥐",
            category: "dessert",
            wrong: "빵이에요. 오늘은 마실 커피를 찾고 있어요.",
          },
          {
            id: "cafe-cookie",
            name: "초코칩 쿠키",
            desc: "바삭한 초코 쿠키",
            price: 1500,
            emoji: "🍪",
            category: "dessert",
            wrong: "쿠키예요. 오늘은 마실 커피를 찾고 있어요.",
          },
          {
            id: "cafe-macaron",
            name: "마카롱",
            desc: "달콤한 색색 과자",
            price: 1800,
            emoji: "🍬",
            category: "dessert",
            wrong: "과자예요. 오늘은 마실 커피를 찾고 있어요.",
          },
          {
            id: "cafe-donut",
            name: "도넛",
            desc: "동그란 튀긴 빵",
            price: 2200,
            emoji: "🍩",
            category: "dessert",
            wrong: "도넛이에요. 오늘은 마실 커피를 찾고 있어요.",
          },
          {
            id: "cafe-brownie",
            name: "브라우니",
            desc: "진한 초코 케이크",
            price: 3200,
            emoji: "🍫",
            category: "dessert",
            wrong: "초코 케이크예요. 오늘은 커피를 연습해요.",
          },
          {
            id: "cafe-egg-sandwich",
            name: "에그샌드위치",
            desc: "달걀을 넣은 샌드위치",
            price: 4000,
            emoji: "🥪",
            category: "dessert",
            soldOut: true,
            wrong: "오늘은 다 팔려서 품절이에요. 다른 메뉴를 골라요.",
          },
        ],
      },
      {
        kind: "modal",
        id: "cafe-option",
        stepLabel: "추가 선택",
        coach: "샷이나 시럽을 더 넣을지 물어봐요. 오늘은 아무것도 넣지 않아요.",
        hint: "아래 노란 '건너뛰기'를 눌러요. 담기는 고른 게 있을 때 눌러요.",
        variant: "option",
        title: "추가 선택",
        subline: "아이스 아메리카노 · 1,500원",
        body: "넣고 싶은 것을 고른 뒤 담기를 눌러요. 그냥 마시려면 건너뛰기예요.",
        choices: [
          {
            id: "shot",
            label: "샷 추가",
            sub: "진한 맛을 더해요",
            price: 500,
            wrong: "샷을 더 넣는 선택이에요. 오늘은 그냥 마셔요.",
          },
          {
            id: "syrup",
            label: "시럽 추가",
            sub: "달콤한 맛을 더해요",
            price: 300,
            wrong: "시럽을 더 넣는 선택이에요. 오늘은 그냥 마셔요.",
          },
        ],
        footer: [
          {
            id: "skip-option",
            label: "건너뛰기",
            sub: "아무것도 넣지 않아요",
            isTarget: true,
            tone: "cta",
          },
          {
            id: "add-option",
            label: "담기",
            sub: "고른 것을 넣어요",
            tone: "plain",
            wrong: "아무것도 고르지 않았어요. 그냥 마시려면 '건너뛰기'를 눌러요.",
          },
        ],
      },
      {
        kind: "cart",
        id: "cafe-cart",
        stepLabel: "장바구니 확인",
        coach: "아래에 담은 메뉴와 값이 나와요. 오른쪽 '결제하기'를 눌러요.",
        hint: "맨 아래 오른쪽 노란 '결제하기' 버튼이에요.",
        dynamic: true,
        title: "장바구니",
        choices: [
          {
            id: "more",
            label: "메뉴 더 담기",
            sub: "다른 것도 담을 때",
            tone: "ghost",
            wrong: "지금은 다 담았어요. 결제로 넘어가 볼까요?",
          },
          {
            id: "pay",
            label: "결제하기",
            sub: "1,500원",
            isTarget: true,
            tone: "cta",
          },
        ],
      },
      {
        kind: "modal",
        id: "cafe-point",
        stepLabel: "포인트 적립",
        coach: "결제 전에 포인트를 쌓을지 물어봐요. 오늘은 그냥 넘어가요.",
        hint: "아래 '건너뛰기'를 눌러요.",
        variant: "ask",
        title: "포인트 적립",
        subline: "적립하시겠어요?",
        body: "휴대폰 번호를 입력하면 포인트가 쌓여요. 안 해도 그냥 결제할 수 있어요.",
        choices: [
          {
            id: "point",
            label: "포인트 적립하기",
            sub: "휴대폰 번호를 입력해요",
            emoji: "📱",
            wrong: "적립은 휴대폰 번호를 눌러야 해요. 오늘은 건너뛰어도 돼요.",
          },
          {
            id: "coupon",
            label: "쿠폰 사용하기",
            sub: "가지고 있는 쿠폰을 써요",
            emoji: "🎟️",
            wrong: "쿠폰을 쓰는 버튼이에요. 쿠폰이 없으면 건너뛰면 돼요.",
          },
        ],
        footer: [
          {
            id: "skip-point",
            label: "건너뛰기",
            sub: "적립하지 않고 결제해요",
            isTarget: true,
            tone: "cta",
          },
        ],
      },
      {
        kind: "card",
        id: "cafe-card",
        stepLabel: "카드 결제",
        coach: "화면 아래 카드 넣는 곳에 카드를 넣어 주세요. 넣었으면 버튼을 눌러요.",
        hint: "카드를 넣은 뒤 '카드 넣었어요' 버튼을 눌러요.",
        amount: 1500,
      },
      {
        kind: "done",
        id: "cafe-done",
        stepLabel: "영수증",
        coach: "결제가 끝났어요. 영수증과 대기 번호를 확인하고 잠시 기다려요.",
        hint: "번호표를 챙겨 가게 앞에서 기다려요.",
        ticketNumber: "12",
        dynamic: true,
        tableNote: "포장 주문 · 가게 앞에서 번호를 불러요",
      },
    ],
  },

  /* ───────────────────────── ② 버거·패스트푸드형 ───────────────────────── */
  {
    id: "burger",
    name: "버거 가게",
    style: "패스트푸드 매장",
    emoji: "🍔",
    mission: "불고기버거 세트 매장에서 먹기",
    missionHelp: "매장 식사로 고르고, 세트에 들어갈 사이드와 음료까지 정해요.",
    accent: "warm",
    store: { brand: "BURGER", tagline: "버거 가게", hours: "오전 10시 ~ 밤 11시" },
    screens: [
      {
        kind: "mode",
        id: "burger-mode",
        stepLabel: "매장·포장 고르기",
        coach: "큰 그림 두 개가 보여요. 오늘은 매장에서 먹고 자리에 앉아요.",
        hint: "왼쪽 '매장 식사' 칸을 눌러요.",
        question: "어디에서 드시나요?",
        choices: [
          {
            id: "store",
            label: "매장 식사",
            sub: "자리에 앉아서 먹어요",
            emoji: "🍽️",
            isTarget: true,
            tone: "primary",
          },
          {
            id: "takeout",
            label: "포장 주문",
            sub: "들고 가서 먹어요",
            emoji: "🛍️",
            wrong: "가지고 가는 버튼이에요. 오늘은 매장에서 먹는 연습이에요.",
          },
        ],
      },
      {
        kind: "menu",
        id: "burger-menu",
        stepLabel: "버거 고르기",
        coach: "왼쪽에 메뉴 종류가 세로로 있어요. 불고기버거를 찾아 눌러요.",
        hint: "'추천' 맨 앞, 'BEST' 표시가 있는 불고기버거예요.",
        interaction: "tap",
        columns: 2,
        categories: [
          { id: "rec", label: "추천" },
          { id: "burger", label: "버거" },
          { id: "set", label: "세트" },
          { id: "side", label: "사이드" },
          { id: "drink", label: "음료" },
        ],
        items: [
          {
            id: "burger-bulgogi",
            name: "불고기버거",
            desc: "달콤한 불고기 소스",
            price: 5500,
            emoji: "🍔",
            category: "rec",
            badge: "BEST",
            isTarget: true,
          },
          {
            id: "burger-shrimp",
            name: "새우버거",
            desc: "통새우가 들어간 버거",
            price: 5900,
            emoji: "🍤",
            category: "rec",
            badge: "NEW",
            wrong: "새우가 들어간 버거예요. 우리는 불고기버거를 찾고 있어요.",
          },
          {
            id: "burger-cheese",
            name: "치즈버거",
            desc: "치즈를 올린 버거",
            price: 5200,
            emoji: "🧀",
            category: "rec",
            wrong: "치즈버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-fries",
            name: "감자튀김",
            desc: "바삭한 감자튀김",
            price: 2000,
            emoji: "🍟",
            category: "rec",
            wrong: "사이드예요. 오늘은 불고기버거를 먼저 골라요.",
          },
          {
            id: "burger-cola",
            name: "콜라",
            desc: "시원한 탄산음료",
            price: 2000,
            emoji: "🥤",
            category: "rec",
            wrong: "음료예요. 오늘은 불고기버거를 먼저 골라요.",
          },
          {
            id: "burger-egg",
            name: "에그버거",
            desc: "달걀을 올린 버거",
            price: 5000,
            emoji: "🍳",
            category: "rec",
            wrong: "달걀을 올린 버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-chicken",
            name: "치킨버거",
            desc: "바삭한 닭고기 버거",
            price: 5500,
            emoji: "🍗",
            category: "burger",
            wrong: "닭고기 버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-bacon",
            name: "베이컨버거",
            desc: "베이컨을 올린 버거",
            price: 6200,
            emoji: "🥓",
            category: "burger",
            wrong: "베이컨 버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-double",
            name: "더블치즈버거",
            desc: "패티 두 장에 치즈",
            price: 6800,
            emoji: "🍔",
            category: "burger",
            wrong: "패티가 두 장인 버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-veggie",
            name: "베지버거",
            desc: "채소 패티 버거",
            price: 5500,
            emoji: "🥬",
            category: "burger",
            wrong: "채소 버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-tower",
            name: "타워버거",
            desc: "높게 쌓은 버거",
            price: 7500,
            emoji: "🍔",
            category: "burger",
            wrong: "높이 쌓은 버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "burger-fish",
            name: "피시버거",
            desc: "생선 살 버거",
            price: 5900,
            emoji: "🐟",
            category: "burger",
            soldOut: true,
            wrong: "오늘은 다 팔려서 품절이에요. 다른 메뉴를 골라요.",
          },
          {
            id: "burger-bulgogi-set",
            name: "불고기버거 세트",
            desc: "버거 + 감자튀김 + 음료",
            price: 7900,
            emoji: "🍟",
            category: "set",
            badge: "세트",
            wrong: "세트예요. 버거를 먼저 고르고 세트로 바꿔요.",
          },
          {
            id: "burger-shrimp-set",
            name: "새우버거 세트",
            desc: "버거 + 감자튀김 + 음료",
            price: 8300,
            emoji: "🍤",
            category: "set",
            wrong: "새우버거 세트예요. 오늘은 불고기버거로 연습해요.",
          },
          {
            id: "burger-chicken-set",
            name: "치킨버거 세트",
            desc: "버거 + 감자튀김 + 음료",
            price: 7900,
            emoji: "🍗",
            category: "set",
            wrong: "치킨버거 세트예요. 오늘은 불고기버거로 연습해요.",
          },
          {
            id: "burger-cheese-set",
            name: "치즈버거 세트",
            desc: "버거 + 감자튀김 + 음료",
            price: 7600,
            emoji: "🧀",
            category: "set",
            wrong: "치즈버거 세트예요. 오늘은 불고기버거로 연습해요.",
          },
          {
            id: "burger-cheesestick",
            name: "치즈스틱",
            desc: "2조각이 들어 있어요",
            price: 2500,
            emoji: "🧈",
            category: "side",
            wrong: "사이드예요. 오늘은 버거와 세트를 먼저 골라요.",
          },
          {
            id: "burger-onion",
            name: "어니언링",
            desc: "동그란 양파 튀김",
            price: 2500,
            emoji: "🧅",
            category: "side",
            wrong: "사이드예요. 오늘은 버거와 세트를 먼저 골라요.",
          },
          {
            id: "burger-nugget",
            name: "너겟",
            desc: "4조각이 들어 있어요",
            price: 2500,
            emoji: "🍗",
            category: "side",
            wrong: "사이드예요. 오늘은 버거와 세트를 먼저 골라요.",
          },
          {
            id: "burger-fries-l",
            name: "감자튀김 L",
            desc: "큰 사이즈 감자튀김",
            price: 2500,
            emoji: "🍟",
            category: "side",
            wrong: "사이드예요. 오늘은 버거와 세트를 먼저 골라요.",
          },
          {
            id: "burger-salad",
            name: "코울슬로",
            desc: "시원한 양배추 샐러드",
            price: 1800,
            emoji: "🥗",
            category: "side",
            wrong: "사이드예요. 오늘은 버거와 세트를 먼저 골라요.",
          },
          {
            id: "burger-cider",
            name: "사이다",
            desc: "달콤한 탄산음료",
            price: 2000,
            emoji: "🥂",
            category: "drink",
            wrong: "음료예요. 오늘은 버거를 먼저 고르고 세트로 정해요.",
          },
          {
            id: "burger-zero",
            name: "제로콜라",
            desc: "설탕을 뺀 콜라",
            price: 2000,
            emoji: "🥤",
            category: "drink",
            wrong: "제로콜라예요. 오늘은 보통 콜라로 연습해요.",
          },
          {
            id: "burger-ade",
            name: "레몬에이드",
            desc: "상큼한 레몬 음료",
            price: 2800,
            emoji: "🍋",
            category: "drink",
            wrong: "음료예요. 오늘은 버거를 먼저 고르고 세트로 정해요.",
          },
          {
            id: "burger-americano",
            name: "아메리카노",
            desc: "차가운 커피",
            price: 2500,
            emoji: "☕",
            category: "drink",
            wrong: "커피예요. 오늘은 콜라로 연습해요.",
          },
          {
            id: "burger-water",
            name: "생수",
            desc: "무료로 드려요",
            price: 0,
            emoji: "💧",
            category: "drink",
            wrong: "생수는 카운터에서 그냥 받을 수 있어요.",
          },
        ],
      },
      {
        kind: "modal",
        id: "burger-set",
        stepLabel: "단품·세트",
        coach: "버거를 고르면 단품과 세트 중에 물어봐요. 세트는 감자튀김과 음료가 와요.",
        hint: "'세트로 주문하기'를 눌러요. 값은 7,900원이에요.",
        variant: "cards",
        title: "어떻게 드릴까요?",
        subline: "불고기버거",
        choices: [
          {
            id: "single",
            label: "단품으로 먹기",
            include: "불고기버거만 나와요",
            priceText: "5,500원",
            tone: "plain",
            wrong: "버거만 나오는 단품이에요. 오늘은 세트를 연습해요.",
          },
          {
            id: "set",
            label: "세트로 주문하기",
            include: "감자튀김 + 음료가 함께 와요",
            priceText: "7,900원",
            isTarget: true,
            tone: "cta",
            tag: "추천",
          },
        ],
      },
      {
        kind: "modal",
        id: "burger-side",
        stepLabel: "사이드 고르기",
        coach: "세트에 들어갈 사이드를 골라요. 기본은 감자튀김이에요.",
        hint: "'감자튀김'을 눌러요. 값을 더 내지 않아요.",
        variant: "ask",
        title: "사이드를 골라 주세요",
        subline: "세트 구성 · 1개",
        choices: [
          {
            id: "fries",
            label: "감자튀김",
            sub: "기본 사이드예요",
            priceText: "0원",
            emoji: "🍟",
            isTarget: true,
            tone: "cta",
            tag: "기본",
          },
          {
            id: "cheesestick-side",
            label: "치즈스틱",
            sub: "값이 조금 더 들어요",
            priceText: "+1,500원",
            emoji: "🧈",
            wrong: "값이 더 드는 사이드예요. 기본 감자튀김으로 연습해요.",
          },
          {
            id: "onion",
            label: "어니언링",
            sub: "값이 조금 더 들어요",
            priceText: "+1,500원",
            emoji: "🧅",
            wrong: "값이 더 드는 사이드예요. 기본 감자튀김으로 연습해요.",
          },
        ],
      },
      {
        kind: "modal",
        id: "burger-drink",
        stepLabel: "음료 고르기",
        coach: "마실 것을 골라요. 콜라를 눌러 볼까요.",
        hint: "'콜라'를 눌러요. 제로콜라와 헷갈리지 않게 이름을 봐요.",
        variant: "ask",
        title: "음료를 골라 주세요",
        subline: "세트 구성 · 1개",
        choices: [
          {
            id: "cola",
            label: "콜라",
            sub: "보통 콜라예요",
            priceText: "0원",
            emoji: "🥤",
            isTarget: true,
            tone: "cta",
            tag: "기본",
          },
          {
            id: "cider",
            label: "사이다",
            sub: "달콤하고 탄산이 강해요",
            priceText: "0원",
            emoji: "🥂",
            wrong: "사이다예요. 오늘은 콜라로 연습해요.",
          },
          {
            id: "zero",
            label: "제로콜라",
            sub: "설탕이 들어가지 않았어요",
            priceText: "0원",
            emoji: "🥤",
            wrong: "제로콜라예요. 보통 콜라를 찾아보세요.",
          },
        ],
      },
      {
        kind: "modal",
        id: "burger-upsell",
        stepLabel: "추가 권유",
        coach: "가게에서 한 가지 더 권해요. 필요 없으면 괜찮다고 하면 돼요.",
        hint: "더 필요 없으면 '추가 안 함'을 눌러요.",
        variant: "cards",
        title: "치즈스틱 하나 더 드릴까요?",
        subline: "2조각 +2,000원",
        choices: [
          {
            id: "add-cheese",
            label: "치즈스틱 추가",
            include: "2조각이 더 와요",
            priceText: "+2,000원",
            tone: "plain",
            wrong: "값이 더 드는 추가예요. 필요 없으면 괜찮다고 하면 돼요.",
          },
          {
            id: "no-thanks",
            label: "추가 안 함",
            include: "그냥 주문해요",
            priceText: "0원",
            isTarget: true,
            tone: "cta",
          },
        ],
      },
      {
        kind: "cart",
        id: "burger-cart",
        stepLabel: "주문 확인",
        coach: "아래 주문내역이 맞는지 보고, 오른쪽 '주문 완료'를 눌러요.",
        hint: "맨 아래 오른쪽 빨간 '주문 완료' 버튼이에요.",
        title: "주문 내역",
        lines: [
          { name: "불고기버거 세트", qty: 1, price: 7900 },
          { name: "감자튀김", qty: 1, price: 0 },
          { name: "콜라", qty: 1, price: 0 },
        ],
        total: 7900,
        choices: [
          {
            id: "cancel-order",
            label: "주문 취소",
            sub: "처음부터 다시 해요",
            tone: "plain",
            wrong: "주문을 그만두는 버튼이에요. 오늘은 끝까지 주문해 봐요.",
          },
          {
            id: "order-complete",
            label: "주문 완료",
            sub: "7,900원 결제로 넘어가요",
            isTarget: true,
            tone: "cta",
          },
        ],
      },
      {
        kind: "card",
        id: "burger-card",
        stepLabel: "카드 결제",
        coach: "화면 아래 카드 넣는 곳에 카드를 넣어 주세요. 넣었으면 버튼을 눌러요.",
        hint: "카드를 넣은 뒤 '카드 넣었어요' 버튼을 눌러요.",
        amount: 7900,
      },
      {
        kind: "done",
        id: "burger-done",
        stepLabel: "번호표",
        coach: "주문이 끝났어요. 번호표를 들고 자리에 앉아 기다리면 돼요.",
        hint: "번호표를 챙겨 자리에 앉아요.",
        ticketNumber: "27",
        lines: [
          { name: "불고기버거 세트", qty: 1, price: 7900 },
          { name: "감자튀김", qty: 1, price: 0 },
          { name: "콜라", qty: 1, price: 0 },
        ],
        total: 7900,
        tableNote: "매장 식사 · 자리에서 번호를 불러요",
      },
    ],
  },

  /* ───────────────────────── ③ 동네 식당·분식형 ───────────────────────── */
  {
    id: "bunsik",
    name: "동네 식당",
    style: "분식·한식 식당",
    emoji: "🍚",
    mission: "김치찌개 1개 + 공기밥 1개 주문하기",
    missionHelp: "메뉴를 누르고 수량을 맞춘 뒤, 카드로 계산해요.",
    accent: "good",
    store: { brand: "동네 식당", tagline: "분식 · 한식", hours: "오전 9시 ~ 밤 9시" },
    screens: [
      {
        kind: "menu",
        id: "bunsik-menu",
        stepLabel: "메뉴 담기",
        coach: "메뉴를 누르면 아래에 담겨요. 김치찌개와 공기밥을 담아요.",
        hint: "김치찌개를 누르고, 위의 '추가/사이드' 탭에서 공기밥을 눌러요.",
        interaction: "cart",
        columns: 2,
        categories: [
          { id: "meal", label: "식사류" },
          { id: "snack", label: "분식류" },
          { id: "extra", label: "추가/사이드" },
          { id: "drink", label: "음료" },
        ],
        requireQty: { "bunsik-kimchi": 1, "bunsik-rice": 1 },
        cta: "결제하기",
        items: [
          {
            id: "bunsik-kimchi",
            name: "김치찌개",
            desc: "얼큰한 김치찌개",
            price: 8000,
            emoji: "🍲",
            category: "meal",
            badge: "인기",
            isTarget: true,
          },
          {
            id: "bunsik-doenjang",
            name: "된장찌개",
            desc: "구수한 된장찌개",
            price: 8000,
            emoji: "🥘",
            category: "meal",
            wrong: "된장찌개예요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "bunsik-jeyuk",
            name: "제육덮밥",
            desc: "매콤한 고기 덮밥",
            price: 9000,
            emoji: "🍛",
            category: "meal",
            wrong: "덮밥이에요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "bunsik-bibimbap",
            name: "비빔밥",
            desc: "나물을 넣고 비벼 먹어요",
            price: 9000,
            emoji: "🥗",
            category: "meal",
            wrong: "비빔밥이에요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "bunsik-gukbap",
            name: "돼지국밥",
            desc: "진한 돼지고기 국밥",
            price: 9500,
            emoji: "🍜",
            category: "meal",
            wrong: "국밥이에요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "bunsik-bulgogi",
            name: "불고기덮밥",
            desc: "달콤한 불고기 덮밥",
            price: 9500,
            emoji: "🍱",
            category: "meal",
            wrong: "덮밥이에요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "bunsik-gimbap",
            name: "김밥",
            desc: "한 줄 김밥",
            price: 3500,
            emoji: "🍙",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-ramen",
            name: "라면",
            desc: "매운 라면",
            price: 4500,
            emoji: "🍜",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-tteokbokki",
            name: "떡볶이",
            desc: "매콤한 떡볶이",
            price: 4000,
            emoji: "🌶️",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-sundae",
            name: "순대",
            desc: "쫀득한 순대 한 접시",
            price: 4000,
            emoji: "🥓",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-twigim",
            name: "모둠튀김",
            desc: "바삭한 튀김 모둠",
            price: 3000,
            emoji: "🍤",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-udon",
            name: "우동",
            desc: "따뜻한 우동",
            price: 5000,
            emoji: "🍲",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-rice",
            name: "공기밥",
            desc: "흰 쌀밥 한 그릇",
            price: 1000,
            emoji: "🍚",
            category: "extra",
            isTarget: true,
          },
          {
            id: "bunsik-egg",
            name: "계란후라이",
            desc: "노른자가 반숙이에요",
            price: 1000,
            emoji: "🍳",
            category: "extra",
            wrong: "계란후라이예요. 오늘은 공기밥을 하나 담아요.",
          },
          {
            id: "bunsik-cheese",
            name: "치즈 추가",
            desc: "찌개에 치즈를 올려요",
            price: 1000,
            emoji: "🧀",
            category: "extra",
            wrong: "치즈 추가예요. 오늘은 공기밥을 하나 담아요.",
          },
          {
            id: "bunsik-sari",
            name: "라면사리",
            desc: "라면을 더 넣어요",
            price: 1500,
            emoji: "🍜",
            category: "extra",
            wrong: "라면사리예요. 오늘은 공기밥을 하나 담아요.",
          },
          {
            id: "bunsik-mandu",
            name: "군만두",
            desc: "바삭하게 구운 만두",
            price: 3000,
            emoji: "🥟",
            category: "extra",
            wrong: "군만두예요. 오늘은 공기밥을 하나 담아요.",
          },
          {
            id: "bunsik-rice-large",
            name: "공기밥 곱빼기",
            desc: "밥을 넉넉하게",
            price: 1500,
            emoji: "🍚",
            category: "extra",
            wrong: "곱빼기예요. 오늘은 보통 공기밥 하나만 담아요.",
          },
          {
            id: "bunsik-gim",
            name: "김 추가",
            desc: "김 한 봉지",
            price: 3000,
            emoji: "🍙",
            category: "extra",
            wrong: "김이에요. 오늘은 공기밥을 담아요.",
          },
          {
            id: "bunsik-cola",
            name: "콜라",
            desc: "시원한 콜라",
            price: 2000,
            emoji: "🥤",
            category: "drink",
            wrong: "음료예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-cider",
            name: "사이다",
            desc: "시원한 사이다",
            price: 2000,
            emoji: "🥂",
            category: "drink",
            wrong: "음료예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-sikhye",
            name: "식혜",
            desc: "달콤한 식혜",
            price: 2500,
            emoji: "🍶",
            category: "drink",
            wrong: "음료예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-water",
            name: "생수",
            desc: "시원한 물",
            price: 1000,
            emoji: "💧",
            category: "drink",
            wrong: "물이에요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-milk",
            name: "우유",
            desc: "시원한 흰 우유",
            price: 1500,
            emoji: "🥛",
            category: "drink",
            wrong: "우유예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "bunsik-coffee",
            name: "커피",
            desc: "따뜻한 커피",
            price: 2000,
            emoji: "☕",
            category: "drink",
            wrong: "커피예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
        ],
      },
      {
        kind: "modal",
        id: "bunsik-pay",
        stepLabel: "결제수단 고르기",
        coach: "어떻게 계산할지 골라요. 카드를 골라 주세요.",
        hint: "'신용카드'를 눌러요.",
        variant: "pay",
        title: "결제수단을 골라 주세요",
        subline: "9,000원",
        choices: [
          {
            id: "card",
            label: "신용카드",
            sub: "카드를 꽂아서 계산해요",
            emoji: "💳",
            isTarget: true,
            tone: "cta",
          },
          {
            id: "easy-pay",
            label: "간편결제",
            sub: "휴대폰을 대어요",
            emoji: "📱",
            wrong: "휴대폰으로 대는 방법이에요. 오늘은 카드로 연습해요.",
          },
        ],
      },
      {
        kind: "card",
        id: "bunsik-card",
        stepLabel: "카드 결제",
        coach: "화면 아래 카드 넣는 곳에 카드를 넣어 주세요. 넣었으면 버튼을 눌러요.",
        hint: "카드를 넣은 뒤 '카드 넣었어요' 버튼을 눌러요.",
        dynamic: true,
      },
      {
        kind: "done",
        id: "bunsik-done",
        stepLabel: "번호표",
        coach: "주문이 끝났어요. 번호표를 받아 자리에 앉아 기다려요.",
        hint: "번호표를 챙겨 자리에 앉아요.",
        ticketNumber: "5",
        dynamic: true,
        tableNote: "매장 식사 · 자리에서 번호를 불러요",
      },
    ],
  },
];

export function getKiosk(id: KioskId): Kiosk {
  const found = KIOSKS.find((k) => k.id === id);
  if (!found) throw new Error(`unknown kiosk: ${id}`);
  return found;
}

export function menuOf(kiosk: Kiosk): Extract<Screen, { kind: "menu" }> {
  const menu = kiosk.screens.find((s): s is Extract<Screen, { kind: "menu" }> => s.kind === "menu");
  if (!menu) throw new Error(`kiosk ${kiosk.id} has no menu screen`);
  return menu;
}

export function menuItems(kiosk: Kiosk): MenuItem[] {
  return menuOf(kiosk).items;
}

export function won(n: number): string {
  return n.toLocaleString("ko-KR") + "원";
}

/** 홈 화면 미리보기용: 업종별 대표 색 */
export const KIOSK_LOOK: Record<
  KioskId,
  { header: string; headerText: string; accent: string; accentText: string; body: string; bar: string; barText: string }
> = {
  cafe: {
    header: "#FFD400",
    headerText: "#141414",
    accent: "#141414",
    accentText: "#FFD400",
    body: "#F2F2F2",
    bar: "#141414",
    barText: "#FFFFFF",
  },
  burger: {
    header: "#B3121B",
    headerText: "#FFFFFF",
    accent: "#B3121B",
    accentText: "#FFFFFF",
    body: "#F3F1EE",
    bar: "#FFFFFF",
    barText: "#1B1B1B",
  },
  bunsik: {
    header: "#2C2520",
    headerText: "#F6E9CE",
    accent: "#B4401C",
    accentText: "#FFFFFF",
    body: "#F6F1E6",
    bar: "#FFFFFF",
    barText: "#241E19",
  },
};

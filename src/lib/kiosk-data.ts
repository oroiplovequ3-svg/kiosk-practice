export type KioskId = "cafe" | "burger" | "bunsik";

export type Choice = {
  id: string;
  label: string;
  sub?: string;
  price?: number;
  isTarget?: boolean;
  wrong?: string;
  emoji?: string;
  tone?: "primary" | "plain" | "cta" | "ghost" | "cancel";
};

export type MenuItem = {
  id: string;
  name: string;
  desc: string;
  price: number;
  emoji: string;
  category: string;
  isTarget?: boolean;
  wrong?: string;
};

export type Screen =
  | {
      kind: "choice";
      id: string;
      stepLabel: string;
      coach: string;
      hint: string;
      question: string;
      choices: Choice[];
      layout?: "pair" | "list";
      popup?: { title: string; body: string };
    }
  | {
      kind: "menu";
      id: string;
      stepLabel: string;
      coach: string;
      hint: string;
      categories?: { id: string; label: string }[];
      items: MenuItem[];
      interaction: "tap" | "cart";
      requireQty?: Record<string, number>;
      cta?: string;
    }
  | {
      kind: "cart";
      id: string;
      stepLabel: string;
      coach: string;
      hint: string;
      lines?: { name: string; qty: number; price: number }[];
      total?: number;
      dynamic?: boolean;
      choices: Choice[];
    }
  | {
      kind: "card";
      id: string;
      stepLabel: string;
      coach: string;
      hint: string;
      amount?: number;
      dynamic?: boolean;
    }
  | {
      kind: "done";
      id: string;
      stepLabel: string;
      coach: string;
      hint: string;
      ticketNumber: string;
      lines?: { name: string; qty: number; price: number }[];
      total?: number;
      dynamic?: boolean;
      tableNote: string;
    };

export type Kiosk = {
  id: KioskId;
  name: string;
  style: string;
  emoji: string;
  mission: string;
  missionHelp: string;
  accent: "brand" | "warm" | "good";
  screens: Screen[];
};

export const KIOSKS: Kiosk[] = [
  {
    id: "cafe",
    name: "커피 전문점",
    style: "저가 커피 매장",
    emoji: "☕",
    mission: "시원한 아메리카노 1잔 포장 주문하기",
    missionHelp: "포장으로 고르고, 아이스 아메리카노를 담아 결제해요.",
    accent: "brand",
    screens: [
      {
        kind: "choice",
        id: "cafe-mode",
        stepLabel: "매장·포장 고르기",
        coach: "먼저 어디서 드실지 골라요. 오늘은 포장이에요.",
        hint: "'포장하기' 버튼을 찾아 눌러 보세요.",
        question: "드시고 가시나요, 포장하시나요?",
        layout: "pair",
        choices: [
          {
            id: "store",
            label: "매장에서 먹기",
            sub: "가게 안에서 드려요",
            emoji: "🍽️",
            wrong: "가게 안에서 먹는 버튼이에요. 오늘은 가지고 나가는 '포장'이에요.",
          },
          {
            id: "takeout",
            label: "포장하기",
            sub: "들고 가서 드려요",
            emoji: "🛍️",
            isTarget: true,
            tone: "primary",
          },
        ],
      },
      {
        kind: "menu",
        id: "cafe-menu",
        stepLabel: "메뉴 고르기",
        coach: "커피 메뉴예요. 시원한 아메리카노를 찾아 눌러요.",
        hint: "이름 아래 '차가운 블랙커피'라고 적힌 아이스 아메리카노예요.",
        interaction: "tap",
        categories: [
          { id: "coffee", label: "커피" },
          { id: "tea", label: "차·음료" },
          { id: "dessert", label: "디저트" },
        ],
        items: [
          {
            id: "cafe-ice-americano",
            name: "아이스 아메리카노",
            desc: "차가운 블랙커피",
            price: 1500,
            emoji: "🥤",
            category: "coffee",
            isTarget: true,
          },
          {
            id: "cafe-hot-americano",
            name: "핫 아메리카노",
            desc: "따뜻한 블랙커피",
            price: 1500,
            emoji: "☕",
            category: "coffee",
            wrong: "따뜻한 커피예요. 우리는 '시원한' 커피를 찾고 있어요.",
          },
          {
            id: "cafe-latte",
            name: "카페라떼",
            desc: "우유를 넣은 커피",
            price: 2500,
            emoji: "🥛",
            category: "coffee",
            wrong: "우유가 들어간 커피예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-vanilla",
            name: "바닐라라떼",
            desc: "달콤한 우유 커피",
            price: 3000,
            emoji: "🍦",
            category: "coffee",
            wrong: "달콤한 라떼예요. 오늘은 아메리카노를 연습해요.",
          },
          {
            id: "cafe-grapefruit",
            name: "자몽에이드",
            desc: "상큼한 과일 음료",
            price: 3000,
            emoji: "🍊",
            category: "tea",
            wrong: "과일 음료예요. 오늘은 커피 메뉴를 찾고 있어요.",
          },
          {
            id: "cafe-choco",
            name: "초코케이크",
            desc: "달콤한 조각 케이크",
            price: 3500,
            emoji: "🍰",
            category: "dessert",
            wrong: "디저트예요. 오늘은 마실 커피를 찾고 있어요.",
          },
        ],
      },
      {
        kind: "choice",
        id: "cafe-option",
        stepLabel: "추가 선택",
        coach: "샷이나 시럽을 더 넣을지 물어봐요. 더 넣지 않아도 돼요.",
        hint: "그냥 마시려면 아래 '건너뛰기'를 누르면 돼요.",
        question: "샷이나 시럽을 추가하시겠어요?",
        layout: "list",
        popup: {
          title: "추가 선택",
          body: "샷 추가 +500원, 시럽 추가 +300원",
        },
        choices: [
          {
            id: "shot",
            label: "샷 추가하기",
            sub: "진한 맛을 더해요",
            price: 500,
            tone: "plain",
            wrong: "샷을 더 넣는 버튼이에요. 그냥 마시려면 건너뛰기를 눌러요.",
          },
          {
            id: "syrup",
            label: "시럽 추가하기",
            sub: "달콤한 맛을 더해요",
            price: 300,
            tone: "plain",
            wrong: "시럽을 더 넣는 버튼이에요. 그냥 마시려면 건너뛰기를 눌러요.",
          },
          { id: "skip-option", label: "건너뛰기", sub: "아무것도 더 넣지 않아요", isTarget: true, tone: "cta" },
        ],
      },
      {
        kind: "cart",
        id: "cafe-cart",
        stepLabel: "주문 확인",
        coach: "담은 메뉴가 맞는지 한번 보고, 주문하기를 눌러요.",
        hint: "맞으면 맨 아래 '주문하기' 버튼을 눌러요.",
        lines: [{ name: "아이스 아메리카노", qty: 1, price: 1500 }],
        total: 1500,
        choices: [
          {
            id: "more",
            label: "메뉴 더 담기",
            sub: "다른 것도 담을 때",
            tone: "ghost",
            wrong: "지금은 다 담았어요. 주문을 마무리해 볼까요?",
          },
          { id: "order", label: "주문하기", sub: "1,500원 결제로 넘어가요", isTarget: true, tone: "cta" },
        ],
      },
      {
        kind: "choice",
        id: "cafe-point",
        stepLabel: "적립·쿠폰",
        coach: "포인트를 쌓거나 쿠폰을 쓸지 물어봐요. 오늘은 그냥 넘어가요.",
        hint: "적립하지 않아도 주문할 수 있어요. '건너뛰기'를 눌러요.",
        question: "포인트를 적립하시겠어요?",
        layout: "list",
        popup: {
          title: "포인트 적립",
          body: "휴대폰 번호를 눌러야 해요. 안 해도 그냥 결제할 수 있어요.",
        },
        choices: [
          {
            id: "point",
            label: "포인트 적립하기",
            sub: "휴대폰 번호를 입력해요",
            tone: "plain",
            wrong: "적립은 휴대폰 번호를 눌러야 해요. 오늘은 건너뛰어도 돼요.",
          },
          {
            id: "coupon",
            label: "쿠폰 사용하기",
            sub: "쿠폰 번호를 입력해요",
            tone: "plain",
            wrong: "쿠폰을 쓰는 버튼이에요. 쿠폰이 없으면 건너뛰면 돼요.",
          },
          { id: "skip-point", label: "건너뛰기", sub: "적립하지 않고 결제해요", isTarget: true, tone: "cta" },
        ],
      },
      {
        kind: "card",
        id: "cafe-card",
        stepLabel: "카드 결제",
        coach: "카드 넣는 곳에 카드를 넣어 주세요. 넣으셨으면 아래 버튼을 눌러요.",
        hint: "카드를 넣은 뒤 '카드 넣었어요' 버튼을 눌러요.",
        amount: 1500,
      },
      {
        kind: "done",
        id: "cafe-done",
        stepLabel: "번호표 받기",
        coach: "주문이 끝났어요. 번호표를 받아 가게 앞에서 기다리면 돼요.",
        hint: "번호표를 챙기고 잠시 기다려요.",
        ticketNumber: "12",
        lines: [{ name: "아이스 아메리카노", qty: 1, price: 1500 }],
        total: 1500,
        tableNote: "포장 주문 · 가게 앞에서 번호를 불러요",
      },
    ],
  },
  {
    id: "burger",
    name: "버거 가게",
    style: "패스트푸드 매장",
    emoji: "🍔",
    mission: "불고기버거 세트 매장에서 먹기",
    missionHelp: "매장 식사로 고르고, 세트에 들어갈 사이드와 음료까지 정해요.",
    accent: "warm",
    screens: [
      {
        kind: "choice",
        id: "burger-mode",
        stepLabel: "매장·포장 고르기",
        coach: "먼저 어디서 드실지 골라요. 오늘은 매장에서 먹어요.",
        hint: "'매장에서 먹기' 버튼을 찾아 눌러요.",
        question: "드시고 가시나요, 포장하시나요?",
        layout: "pair",
        choices: [
          {
            id: "store",
            label: "매장에서 먹기",
            sub: "가게 안에서 드려요",
            emoji: "🍽️",
            isTarget: true,
            tone: "primary",
          },
          {
            id: "takeout",
            label: "포장하기",
            sub: "들고 가서 드려요",
            emoji: "🛍️",
            wrong: "가지고 가는 버튼이에요. 오늘은 매장에서 먹는 연습이에요.",
          },
        ],
      },
      {
        kind: "menu",
        id: "burger-menu",
        stepLabel: "버거 고르기",
        coach: "버거 메뉴예요. 불고기버거를 찾아 눌러요.",
        hint: "'달콤한 불고기 소스'라고 적힌 버거예요.",
        interaction: "tap",
        items: [
          {
            id: "bulgogi",
            name: "불고기버거",
            desc: "달콤한 불고기 소스 버거",
            price: 5500,
            emoji: "🍔",
            category: "burger",
            isTarget: true,
          },
          {
            id: "shrimp",
            name: "새우버거",
            desc: "통새우가 들어간 버거",
            price: 5900,
            emoji: "🍤",
            category: "burger",
            wrong: "새우가 들어간 버거예요. 우리는 불고기버거를 찾고 있어요.",
          },
          {
            id: "cheese",
            name: "치즈버거",
            desc: "치즈를 올린 버거",
            price: 5200,
            emoji: "🧀",
            category: "burger",
            wrong: "치즈버거예요. 오늘은 불고기버거를 연습해요.",
          },
          {
            id: "chicken",
            name: "치킨버거",
            desc: "바삭한 닭고기 버거",
            price: 5500,
            emoji: "🍗",
            category: "burger",
            wrong: "닭고기 버거예요. 오늘은 불고기버거를 연습해요.",
          },
        ],
      },
      {
        kind: "choice",
        id: "burger-set",
        stepLabel: "단품·세트",
        coach: "단품과 세트 중에 골라요. 세트는 감자튀김과 음료가 함께 와요.",
        hint: "함께 먹으려면 '세트로 주문하기'를 눌러요.",
        question: "단품으로 드실까요, 세트로 드실까요?",
        layout: "list",
        choices: [
          {
            id: "single",
            label: "단품으로 먹기",
            sub: "버거만 와요",
            price: 5500,
            tone: "plain",
            wrong: "버거만 나오는 단품이에요. 오늘은 세트를 연습해요.",
          },
          {
            id: "set",
            label: "세트로 주문하기",
            sub: "버거 + 감자튀김 + 음료",
            price: 7900,
            isTarget: true,
            tone: "cta",
          },
        ],
      },
      {
        kind: "choice",
        id: "burger-side",
        stepLabel: "사이드 고르기",
        coach: "세트에 들어갈 사이드를 골라요. 감자튀김이 기본이에요.",
        hint: "기본은 '감자튀김'이에요. 값을 더 내지 않아요.",
        question: "사이드를 무엇으로 드릴까요?",
        layout: "list",
        choices: [
          {
            id: "fries",
            label: "감자튀김",
            sub: "기본 사이드예요",
            price: 0,
            isTarget: true,
            tone: "cta",
          },
          {
            id: "cheesestick-side",
            label: "치즈스틱",
            sub: "값이 조금 더 들어요",
            price: 1500,
            tone: "plain",
            wrong: "값이 더 드는 사이드예요. 기본 감자튀김으로 연습해요.",
          },
          {
            id: "onion",
            label: "어니언링",
            sub: "값이 조금 더 들어요",
            price: 1500,
            tone: "plain",
            wrong: "값이 더 드는 사이드예요. 기본 감자튀김으로 연습해요.",
          },
        ],
      },
      {
        kind: "choice",
        id: "burger-drink",
        stepLabel: "음료 고르기",
        coach: "마실 것을 골라요. 콜라를 눌러 볼까요.",
        hint: "'콜라'를 눌러요. 제로콜라와 헷갈리지 않게 이름을 봐요.",
        question: "음료는 무엇으로 드릴까요?",
        layout: "list",
        choices: [
          {
            id: "cola",
            label: "콜라",
            sub: "보통 콜라예요",
            isTarget: true,
            tone: "cta",
          },
          { id: "cider", label: "사이다", sub: "달콤하고 탄산이 강해요", tone: "plain", wrong: "사이다예요. 오늘은 콜라로 연습해요." },
          { id: "zero", label: "제로콜라", sub: "설탕이 들어가지 않았어요", tone: "plain", wrong: "제로콜라예요. 보통 콜라를 찾아보세요." },
        ],
      },
      {
        kind: "choice",
        id: "burger-upsell",
        stepLabel: "추가 권유",
        coach: "가게에서 한 가지 더 권해요. 필요 없으면 괜찮다고 하면 돼요.",
        hint: "더 필요 없으면 '추가 안 함'을 눌러요.",
        question: "치즈스틱 하나 더 드릴까요?",
        layout: "list",
        popup: {
          title: "하나 더 드릴까요?",
          body: "치즈스틱 2조각 +2,000원",
        },
        choices: [
          {
            id: "add-cheese",
            label: "치즈스틱 추가",
            sub: "2조각이 더 와요",
            price: 2000,
            tone: "plain",
            wrong: "값이 더 드는 추가예요. 필요 없으면 괜찮다고 하면 돼요.",
          },
          { id: "no-thanks", label: "괜찮아요, 추가 안 함", sub: "그냥 주문해요", isTarget: true, tone: "cta" },
        ],
      },
      {
        kind: "cart",
        id: "burger-cart",
        stepLabel: "주문 확인",
        coach: "담은 것이 맞는지 보고, 결제하기를 눌러요.",
        hint: "맞으면 '결제하기'를 눌러요.",
        lines: [
          { name: "불고기버거 세트", qty: 1, price: 7900 },
          { name: "감자튀김", qty: 1, price: 0 },
          { name: "콜라", qty: 1, price: 0 },
        ],
        total: 7900,
        choices: [
          {
            id: "more",
            label: "메뉴 더 담기",
            sub: "다른 것도 담을 때",
            tone: "ghost",
            wrong: "지금은 다 담았어요. 결제로 넘어가 볼까요?",
          },
          { id: "pay", label: "결제하기", sub: "7,900원 결제로 넘어가요", isTarget: true, tone: "cta" },
        ],
      },
      {
        kind: "card",
        id: "burger-card",
        stepLabel: "카드 결제",
        coach: "카드 넣는 곳에 카드를 넣어 주세요. 넣으셨으면 아래 버튼을 눌러요.",
        hint: "카드를 넣은 뒤 '카드 넣었어요' 버튼을 눌러요.",
        amount: 7900,
      },
      {
        kind: "done",
        id: "burger-done",
        stepLabel: "번호표 받기",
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
  {
    id: "bunsik",
    name: "동네 식당",
    style: "분식·한식 식당",
    emoji: "🍚",
    mission: "김치찌개 1개 + 공기밥 1개 주문하기",
    missionHelp: "메뉴를 누르고 수량을 맞춘 뒤, 카드로 계산해요.",
    accent: "good",
    screens: [
      {
        kind: "menu",
        id: "bunsik-menu",
        stepLabel: "메뉴 고르기",
        coach: "식사 메뉴예요. 김치찌개를 누르고, 공기밥도 하나 담아요.",
        hint: "김치찌개를 누르고, 위의 '추가' 탭에서 공기밥을 눌러요.",
        interaction: "cart",
        categories: [
          { id: "meal", label: "식사" },
          { id: "snack", label: "분식" },
          { id: "extra", label: "추가" },
        ],
        requireQty: { kimchi: 1, rice: 1 },
        cta: "장바구니 보기",
        items: [
          {
            id: "kimchi",
            name: "김치찌개",
            desc: "얼큰한 김치찌개",
            price: 8000,
            emoji: "🍲",
            category: "meal",
            isTarget: true,
          },
          {
            id: "doenjang",
            name: "된장찌개",
            desc: "구수한 된장찌개",
            price: 8000,
            emoji: "🥘",
            category: "meal",
            wrong: "된장찌개예요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "jeyuk",
            name: "제육덮밥",
            desc: "매콤한 고기 덮밥",
            price: 9000,
            emoji: "🍛",
            category: "meal",
            wrong: "덮밥이에요. 오늘은 김치찌개를 주문해요.",
          },
          {
            id: "gimbap",
            name: "김밥",
            desc: "한 줄 김밥",
            price: 3500,
            emoji: "🍙",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "ramen",
            name: "라면",
            desc: "매운 라면",
            price: 4500,
            emoji: "🍜",
            category: "snack",
            wrong: "분식 메뉴예요. 오늘은 김치찌개와 공기밥을 주문해요.",
          },
          {
            id: "rice",
            name: "공기밥",
            desc: "흰 쌀밥 한 그릇",
            price: 1000,
            emoji: "🍚",
            category: "extra",
            isTarget: true,
          },
          {
            id: "egg",
            name: "계란후라이",
            desc: "노른자가 반숙이에요",
            price: 1000,
            emoji: "🍳",
            category: "extra",
            wrong: "계란후라이예요. 오늘은 공기밥을 하나 담아요.",
          },
        ],
      },
      {
        kind: "cart",
        id: "bunsik-cart",
        stepLabel: "장바구니 확인",
        coach: "담은 메뉴와 값을 보고, 주문하기를 눌러요.",
        hint: "김치찌개와 공기밥이 맞으면 '주문하기'를 눌러요.",
        dynamic: true,
        choices: [
          {
            id: "more",
            label: "메뉴 더 담기",
            sub: "다시 메뉴로 돌아가요",
            tone: "ghost",
            wrong: "지금은 다 담았어요. 주문을 마무리해 볼까요?",
          },
          { id: "order", label: "주문하기", isTarget: true, tone: "cta" },
        ],
      },
      {
        kind: "choice",
        id: "bunsik-pay",
        stepLabel: "결제수단 고르기",
        coach: "어떻게 계산할지 골라요. 카드를 골라 주세요.",
        hint: "'신용카드'를 눌러요.",
        question: "어떻게 계산하시겠어요?",
        layout: "list",
        choices: [
          { id: "card", label: "신용카드", sub: "카드를 꽂아서 계산해요", isTarget: true, tone: "cta" },
          { id: "samsung", label: "삼성페이", sub: "휴대폰을 대어요", tone: "plain", wrong: "휴대폰으로 계산하는 방법이에요. 오늘은 카드로 연습해요." },
          { id: "cash", label: "현금", sub: "직원에게 내요", tone: "plain", wrong: "현금은 직원에게 내면 돼요. 오늘은 카드로 연습해요." },
        ],
      },
      {
        kind: "card",
        id: "bunsik-card",
        stepLabel: "카드 결제",
        coach: "카드 넣는 곳에 카드를 넣어 주세요. 넣으셨으면 아래 버튼을 눌러요.",
        hint: "카드를 넣은 뒤 '카드 넣었어요' 버튼을 눌러요.",
        dynamic: true,
      },
      {
        kind: "done",
        id: "bunsik-done",
        stepLabel: "번호표 받기",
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

export function won(n: number): string {
  return n.toLocaleString("ko-KR") + "원";
}

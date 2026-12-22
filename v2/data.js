window.PROJECTS = [
 {
  "id": "nanuri",
  "cats": [
   "real",
   "web"
  ],
  "label": "실무 · 웹 운영",
  "kicker": "Real Service Project · 2026",
  "title": "NANURI 홈페이지",
  "subtitle": "사회적협동조합 공식 홈페이지 + 관리자 페이지 운영·개선",
  "desc": "가사·집수리·돌봄 서비스를 안내하는 실제 운영 사이트를 맡아, 전화 문의를 줄이는 방향으로 메뉴와 안내 페이지를 다시 정리했습니다. 쓰이지 않던 신청서를 전화 상담 안내로 바꾸고, 4개 언어 번역과 관리자 명단 편집 기능을 더했습니다.",
  "meta": [
   [
    "형태",
    "실무 프로젝트 · 운영 중"
   ],
   [
    "담당",
    "기획 · 페이지 개편 · 기능 추가"
   ],
   [
    "Frontend",
    "HTML · CSS · jQuery · GitHub Pages"
   ],
   [
    "Admin",
    "Next.js · GitHub API · Supabase"
   ]
  ],
  "tags": [
   "Real Service",
   "IA Redesign",
   "Admin CMS",
   "i18n (EN·ZH·VI·JA)",
   "Generative AI Video"
  ],
  "notes": [
   "“전화 문의 줄이기”를 목표로 7개로 흩어진 주요 사업 메뉴를 4개로 합치고, 요금·대상·방법을 안내 페이지에서 바로 확인하게 했습니다.",
   "실제 신청은 앱과 전화로만 들어온다는 점을 확인하고, 홈페이지 안 신청서를 지워 전화 상담으로 일원화했습니다.",
   "관리자 페이지에 관리사 명단 편집 기능을 더해 직원이 코드 없이 내용을 고칠 수 있게 하고, 배너 영상은 생성형 AI로 직접 만들었습니다."
  ],
  "links": [
   {
    "href": "https://nanuricoop.co.kr/",
    "label": "사이트 보기",
    "dl": false
   },
   {
    "href": "../assets/ppt/nanuri-homepage.pptx",
    "label": "PPT 다운로드",
    "dl": true
   }
  ],
  "slides": [
   {
    "cap": "프로젝트 표지",
    "src": "../assets/slides/nanuri/slide-01.webp?v=20261215"
   },
   {
    "cap": "프로젝트 개요",
    "src": "../assets/slides/nanuri/slide-02.webp?v=20261215"
   },
   {
    "cap": "메뉴 구조 개편",
    "src": "../assets/slides/nanuri/slide-03.webp?v=20261215"
   },
   {
    "cap": "신청 페이지 개편",
    "src": "../assets/slides/nanuri/slide-04.webp?v=20261215"
   },
   {
    "cap": "가사서비스 통합 안내",
    "src": "../assets/slides/nanuri/slide-05.webp?v=20261215"
   },
   {
    "cap": "4개 언어 지원",
    "src": "../assets/slides/nanuri/slide-06.webp?v=20261215"
   },
   {
    "cap": "관리자 연동 구조",
    "src": "../assets/slides/nanuri/slide-07.webp?v=20261215"
   },
   {
    "cap": "결과와 배운 점",
    "src": "../assets/slides/nanuri/slide-08.webp?v=20261215"
   }
  ]
 },
 {
  "id": "nanuri-data",
  "cats": [
   "real",
   "data"
  ],
  "label": "실무 · 데이터 분석",
  "kicker": "Real Service Project · 2026.12",
  "title": "NANURI 방문 데이터 분석",
  "subtitle": "측정 설계 → 대시보드 → BigQuery SQL → 월간 보고",
  "desc": "방문자 수도 모르던 홈페이지에 측정을 깔고, 목표인 “전화 상담 늘리기”에 맞춰 전화 버튼 클릭을 전환으로 정의했습니다. Looker Studio 대시보드와 BigQuery SQL 8개로 어느 페이지·경로·기기에서 전화가 오는지 찾아 다음 달 할 일로 바꿨습니다.",
  "meta": [
   [
    "형태",
    "실무 프로젝트 · 운영 중"
   ],
   [
    "담당",
    "지표 설계 · 측정 · 분석 · 보고"
   ],
   [
    "Measure",
    "GTM · GA4 · 네이버 서치어드바이저"
   ],
   [
    "Analyze",
    "Looker Studio · BigQuery SQL"
   ]
  ],
  "tags": [
   "Conversion Tracking",
   "KPI Design",
   "Dashboard",
   "BigQuery SQL",
   "Monthly Report"
  ],
  "notes": [
   "핵심 지표를 “전화 버튼을 누른 방문 ÷ 전체 방문”으로 정의했습니다. 클릭 6회가 실제로는 방문 2건이었던 것처럼, 분모를 먼저 정해야 숫자가 흔들리지 않습니다.",
   "GA4 원본 이벤트를 BigQuery로 내보내 방문 단위 뷰를 만들고, 첫 실행에서 일반 검색 방문이 ‘캠페인’으로 잡히는 분류 오류를 찾아 고쳤습니다.",
   "첫 분석(전화 전환율 5.0%)에서 서울형 가사 신청 페이지 28.6%, 모바일 11.1% 같은 차이를 찾아 다음 달 개선 과제로 정리하고, 표본이 작은 값은 ‘판단 보류’로 남겼습니다."
  ],
  "links": [
   {
    "href": "https://nanuricoop.co.kr/",
    "label": "사이트 보기",
    "dl": false
   },
   {
    "href": "../assets/ppt/nanuri-data-analytics.pptx",
    "label": "PPT 다운로드",
    "dl": true
   }
  ],
  "slides": [
   {
    "cap": "프로젝트 표지",
    "src": "../assets/slides/nanuri-data/slide-01.webp?v=20261221"
   },
   {
    "cap": "사이트맵·robots 주소 바로잡기",
    "src": "../assets/slides/nanuri-data/slide-02.webp?v=20261221"
   },
   {
    "cap": "방문 통계 태그 설치",
    "src": "../assets/slides/nanuri-data/slide-03.webp?v=20261221"
   },
   {
    "cap": "전화 버튼 클릭 측정",
    "src": "../assets/slides/nanuri-data/slide-04.webp?v=20261221"
   },
   {
    "cap": "개인정보처리방침 갱신",
    "src": "../assets/slides/nanuri-data/slide-05.webp?v=20261221"
   },
   {
    "cap": "지표 설계",
    "src": "../assets/slides/nanuri-data/slide-06.webp?v=20261221"
   },
   {
    "cap": "Looker Studio 대시보드",
    "src": "../assets/slides/nanuri-data/slide-07.webp?v=20261221"
   },
   {
    "cap": "BigQuery로 직접 묻기",
    "src": "../assets/slides/nanuri-data/slide-08.webp?v=20261221"
   },
   {
    "cap": "분류 버그 수정",
    "src": "../assets/slides/nanuri-data/slide-09.webp?v=20261221"
   },
   {
    "cap": "첫 분석 결과",
    "src": "../assets/slides/nanuri-data/slide-10.webp?v=20261221"
   },
   {
    "cap": "월간 보고",
    "src": "../assets/slides/nanuri-data/slide-11.webp?v=20261221"
   },
   {
    "cap": "결과와 배운 점",
    "src": "../assets/slides/nanuri-data/slide-12.webp?v=20261221"
   }
  ]
 },
 {
  "id": "pengjun",
  "cats": [
   "content"
  ],
  "label": "AI 콘텐츠",
  "kicker": "YouTube Channel Operation · AI Short-form Series",
  "title": "YouTube 채널 운영",
  "subtitle": "AI 캐릭터 숏폼 시리즈 「박펭준」",
  "desc": "취업을 준비하는 현재의 상황을 투영한 캐릭터 ‘박펭준’을 만들고, 기자로 활동하는 여자친구 ‘최펭글’과의 관계를 바탕으로 숏폼 시리즈를 기획했습니다. 생성형 AI로 장면과 영상을 제작한 뒤 대사·자막·편집을 거쳐 YouTube Shorts에 업로드하며 채널을 운영했습니다.",
  "meta": [
   [
    "채널 운영 경험",
    "AI 캐릭터 시리즈 기획 · 제작 · 업로드"
   ],
   [
    "콘텐츠 콘셉트",
    "현재의 나를 투영한 취업준비생 박펭준"
   ],
   [
    "세계관 확장",
    "기자 최펭글과의 관계 · 일상 에피소드"
   ],
   [
    "담당 작업",
    "캐릭터 기획 · AI 영상 제작 · 대사·자막 · 편집"
   ]
  ],
  "tags": [
   "Channel Operation",
   "AI Character",
   "Storytelling",
   "Short-form",
   "Video Editing",
   "Series"
  ],
  "notes": [
   "개인적인 상황을 캐릭터와 세계관으로 전환해 채널의 고유한 콘텐츠 주제로 만들었습니다.",
   "박펭준과 최펭글의 관계를 활용해 단발 영상이 아니라 이어지는 시리즈로 운영했습니다.",
   "생성형 AI 결과물을 장면, 대사, 자막과 편집을 거쳐 실제 업로드 가능한 숏폼으로 완성했습니다."
  ],
  "links": [
   {
    "href": "https://www.youtube.com/@%ED%8E%AD%EA%B7%84-123/shorts",
    "label": "박펭준 YouTube 채널로 이동하기",
    "dl": false
   }
  ],
  "slides": [
   {
    "cap": "",
    "src": "../assets/images/pengjun/park-pengjun.webp"
   },
   {
    "cap": "",
    "src": "../assets/images/pengjun/choi-pengul.webp"
   },
   {
    "cap": "",
    "src": "../assets/images/pengjun/date-episode.webp"
   }
  ]
 },
 {
  "id": "newsroom",
  "cats": [
   "web",
   "team"
  ],
  "label": "팀 프로젝트 · AI 웹",
  "kicker": "Team Project · 2026",
  "title": "NEWSROOM AI",
  "subtitle": "FACTCHECK AI × PERSONA WRITER",
  "desc": "생성형 AI를 활용해 기사 작성, 팩트체크, 콘텐츠 재가공과 기록 관리를 지원하는 뉴스룸 업무보조 웹서비스입니다. 팀 리더로 주제와 기능 구성, 역할과 진행 순서를 정리하고 화면·기능 구현과 테스트, 최종 결과물 정리를 담당했습니다.",
  "meta": [
   [
    "형태",
    "팀 프로젝트"
   ],
   [
    "나의 참여",
    "팀 리더 · 기능 구성 · 구현·테스트 · 결과물 정리"
   ],
   [
    "Frontend",
    "React · Vite"
   ],
   [
    "Backend / Data",
    "Express · MySQL · JWT · AI / STT API"
   ]
  ],
  "tags": [
   "AI Fact Check",
   "Persona Writing",
   "Speech to Text",
   "News API",
   "Team Collaboration"
  ],
  "notes": [
   "기자 인터뷰에서 확인한 문제를 기준으로 기능을 정리했습니다.",
   "분석 결과만 보여주지 않고 출처, 타임라인, 기자 검토와 저장 흐름까지 함께 구성했습니다.",
   "팀 프로젝트에서 화면과 기능을 반복 수정하며 실제 사용 흐름에 맞추는 경험을 했습니다."
  ],
  "links": [
   {
    "href": "https://github.com/dlatkdgns456-ship-it/newsroom-ai",
    "label": "GitHub · README",
    "dl": false
   },
   {
    "href": "../assets/docs/project-pdfs/newsroom-ai-presentation.pdf",
    "label": "발표자료 PDF",
    "dl": true
   }
  ],
  "slides": [
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-01.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-02.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-04.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-09.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-13.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-17.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-23.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/newsroom/slide-38.webp?v=20260724"
   }
  ]
 },
 {
  "id": "tohome",
  "cats": [
   "web"
  ],
  "label": "풀스택 · AI",
  "kicker": "Full Stack Learning Project · 2026",
  "title": "TOHOME",
  "subtitle": "식품 쇼핑몰 클론 + AI 기능 연동",
  "desc": "식품 쇼핑몰 화면을 구현한 뒤 FastAPI와 MySQL을 연결해 회원가입, 로그인, 상품 조회, 장바구니 같은 기본 기능을 만들었습니다. 상품 데이터를 활용하는 AI 챗봇과 이미지 분석 기반 상품 등록 기능을 추가해 프론트엔드, 백엔드, 데이터베이스, AI가 이어지는 흐름을 경험했습니다.",
  "meta": [
   [
    "형태",
    "개인 학습 프로젝트"
   ],
   [
    "구현 범위",
    "프론트엔드 · REST API · DB · AI 연동"
   ],
   [
    "Frontend",
    "HTML · CSS · Vanilla JavaScript"
   ],
   [
    "Backend / AI",
    "FastAPI · MySQL · bcrypt · OpenAI Vision"
   ]
  ],
  "tags": [
   "REST API",
   "MySQL ERD",
   "Cart Sync",
   "AI Chatbot"
  ],
  "notes": [
   "단순 화면 복제에서 끝내지 않고 실제 상품과 회원 데이터를 주고받는 구조로 확장했습니다.",
   "장바구니는 화면 상태와 서버 데이터를 연결하는 과정에 집중했습니다.",
   "상품 이미지를 AI가 분석하고 확인한 결과를 DB에 저장하는 자동화 흐름을 구현했습니다."
  ],
  "links": [
   {
    "href": "https://dlatkdgns456-ship-it.github.io/TOHOME-DEMO/",
    "label": "사이트 보기",
    "dl": false
   },
   {
    "href": "https://github.com/dlatkdgns456-ship-it/TOHOME",
    "label": "GitHub · README",
    "dl": false
   },
   {
    "href": "../assets/ppt/tohome.pptx",
    "label": "PPT 다운로드",
    "dl": true
   }
  ],
  "slides": [
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-01.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-04.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-06.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-07.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-08.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-10.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/tohome/slide-11.webp?v=20260724"
   }
  ]
 },
 {
  "id": "heights",
  "cats": [
   "web"
  ],
  "label": "React",
  "kicker": "React Project · 2026",
  "title": "HEIGHTS. Store Clone",
  "subtitle": "React 기반 패션 이커머스 웹 애플리케이션",
  "desc": "React Router를 이용해 메인, 브랜드, 상품 상세, 장바구니, 고객센터가 이어지는 쇼핑몰 이동 흐름을 만들었습니다. Context API로 장바구니와 리뷰, 문의 상태를 여러 화면에서 공유하고 사용자의 조작이 바로 반영되도록 구현했습니다.",
  "meta": [
   [
    "형태",
    "개인 프로젝트"
   ],
   [
    "핵심 구현",
    "SPA 라우팅 · 전역 상태 · CRUD UI"
   ],
   [
    "Frontend",
    "React · Router v6 · Context API"
   ],
   [
    "Deploy",
    "GitHub Pages"
   ]
  ],
  "tags": [
   "Dynamic Routing",
   "Context API",
   "Cart Calculation",
   "Review / Q&A",
   "Responsive UI"
  ],
  "notes": [
   "쇼핑몰의 여러 화면이 따로 보이지 않도록 사용자 이동 흐름을 먼저 정리했습니다.",
   "상품 ID를 기준으로 상세 정보, 리뷰와 문의가 연결되도록 데이터를 구성했습니다.",
   "GitHub Pages 배포 과정에서 정적 리소스 경로 문제를 해결했습니다."
  ],
  "links": [
   {
    "href": "https://dlatkdgns456-ship-it.github.io/heights-shop/",
    "label": "사이트 보기",
    "dl": false
   },
   {
    "href": "https://github.com/dlatkdgns456-ship-it/heights-shop",
    "label": "GitHub · README",
    "dl": false
   },
   {
    "href": "../assets/ppt/heights-store.pptx",
    "label": "PPT 다운로드",
    "dl": true
   }
  ],
  "slides": [
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-01.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-02.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-04.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-06.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-08.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-09.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-11.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/heights/slide-18.webp?v=20260724"
   }
  ]
 },
 {
  "id": "book",
  "cats": [
   "web"
  ],
  "label": "Vanilla JS",
  "kicker": "Vanilla JavaScript Project · 2026",
  "title": "BOOK ARCHIVE",
  "subtitle": "Kakao Book Search API 기반 온라인 서점",
  "desc": "Kakao Book Search API에서 실제 도서 정보를 받아 검색 결과와 상세 화면을 구성했습니다. 검색에서 상세, 장바구니, 마이룸으로 이동하는 흐름을 만들고 localStorage를 사용해 페이지가 바뀌어도 장바구니와 다크모드 상태가 유지되도록 구현했습니다.",
  "meta": [
   [
    "형태",
    "개인 프로젝트"
   ],
   [
    "핵심 구현",
    "외부 API · 동적 렌더링 · 상태 영속화"
   ],
   [
    "Frontend",
    "HTML · CSS · Vanilla JavaScript"
   ],
   [
    "Data",
    "Kakao Book Search API · localStorage"
   ]
  ],
  "tags": [
   "Kakao API",
   "Dynamic Rendering",
   "localStorage",
   "Dark Mode",
   "Empty State"
  ],
  "notes": [
   "프레임워크 없이 브라우저 기본 기능만으로 서비스 흐름을 만들었습니다.",
   "같은 bookCart 키를 사용해 메인, 상세, 장바구니, 마이룸의 상태를 연결했습니다.",
   "API 응답을 그대로 보여주지 않고 카드와 상세 화면에 맞게 다시 가공했습니다."
  ],
  "links": [
   {
    "href": "https://dlatkdgns456-ship-it.github.io/2027/",
    "label": "사이트 보기",
    "dl": false
   },
   {
    "href": "https://github.com/dlatkdgns456-ship-it/2027",
    "label": "GitHub · README",
    "dl": false
   },
   {
    "href": "../assets/ppt/book-archive.pptx",
    "label": "PPT 다운로드",
    "dl": true
   }
  ],
  "slides": [
   {
    "cap": "",
    "src": "../assets/slides/book/slide-01.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/book/slide-02.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/book/slide-04.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/book/slide-05.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/book/slide-07.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/book/slide-09.webp?v=20260724"
   },
   {
    "cap": "",
    "src": "../assets/slides/book/slide-13.webp?v=20260724"
   }
  ]
 }
];

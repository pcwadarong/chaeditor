/**
 * Mermaid diagrams in the shapes that used to be hard to read: branches, long rows, wide trees,
 * author colors, and messages between participants.
 */
export const mermaidMarkdown = `## 갈림길이 있는 순서

\`\`\`mermaid
flowchart TD
  A["화분 살펴보기<br>잎이 처졌는지 봐요"] --> B{"흙이<br>말랐나요?"}
  B -->|예| C["물 주기<br>화분 아래로 물이 나올 때까지 천천히 줘요"]
  B -->|아니오| D["창가로 옮기기<br>바람과 햇빛이 모자랄 수 있어요"]
  C --> E["날짜 적어 두기"]
  D --> E
  style C fill:#dfd,stroke:#2a2
\`\`\`

## 좁은 화면에서는 세로로 서는 긴 줄

\`\`\`mermaid
flowchart LR
  A[원두 고르기] --> B[무게 재기] --> C[갈기] --> D[물 끓이기] --> E[뜸 들이기] --> F[마시기]
  F --> A
\`\`\`

## 옆으로 퍼지는 가지

\`\`\`mermaid
flowchart TD
  T[주말 여행 준비] --> P["짐 싸기<br>전날 밤에"]
  T --> H["집 정리<br>나가기 직전에"]
  P --> P1[갈아입을 옷]
  P --> P2[충전기와 보조 배터리]
  P --> P3[세면도구]
  H --> H1[창문 닫기]
  H --> H2[화분에 물 주기]
  H --> H3[쓰레기 버리기]
\`\`\`

## 묶음

\`\`\`mermaid
flowchart LR
  subgraph Home["집에서"]
    A([출발]) --> B[도시락 챙기기]
  end
  subgraph Park["공원에서"]
    C[돗자리 펴기] --> D[점심 먹기]
  end
  B -->|버스로 20분| C
\`\`\`

## 주고받기

\`\`\`mermaid
sequenceDiagram
  participant M as 나
  participant L as 동네 도서관
  participant N as 옆 동네 도서관
  M->>L: 읽고 싶은 책 신청하기
  L->>L: 책장과 반납함을 다시 확인
  L->>N: 책 보내 달라고 부탁
  Note over N: 사흘쯤 걸려요
  N-->>L: 책 도착
  L-->>M: 찾으러 올 날짜 안내
\`\`\`

## Mermaid keeps its own light theme for the other kinds

\`\`\`mermaid
pie title Weekend
  "Sleep" : 46
  "Walk" : 28
  "Cook" : 26
\`\`\`
`;

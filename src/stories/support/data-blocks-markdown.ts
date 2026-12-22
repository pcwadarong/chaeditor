/**
 * Document that uses every data block, including one that fails to parse.
 */
export const dataBlocksMarkdown = `## 누가 무엇을 보내나

주문 서버가 재고와 결제를 함께 확인해요. [예약에 실패하면 주문도 저장하지 않아요.](#md-mark:) 그래서 결제만 되고 주문이 없는 상태가 생기지 않아요.

\`\`\`sequence
title: 주문 서버가 재고를 확인하고 결제를 예약하는 순서
actors: 구매자, 주문 서버, 결제사
구매자 -> 주문 서버: 저장된 카드로 주문하기
주문 서버: 재고와 가격을 다시 확인
주문 서버: 쿠폰 유효 기간 확인
주문 서버 -> 결제사: 결제 금액 예약
결제사 --> 주문 서버: 예약 번호
! 주문 서버: 예약에 성공했을 때만 주문 저장
주문 서버 --> 구매자: 주문 완료 또는 카드 오류 안내
\`\`\`

\`\`\`sequence
title: Five actors, and an arrow that crosses other lifelines
actors: Browser, Gateway, Auth, Orders, Ledger
Browser -> Gateway: POST /orders
Gateway -> Auth: Verify session: is it still valid?
Auth --> Gateway: User id
! Gateway -> Ledger: Reserve amount -> before the order exists
Ledger --> Browser: Receipt
Orders: Create the order
\`\`\`

## 어떤 순서로 진행되나

\`\`\`steps
title: 정책 문서 하나가 모든 판단의 기준이 돼요
1. 정책 문서 | 규칙과 정책을 한곳에 모아요
2. 시스템 | 규칙, 에이전트, 봇이 문서를 읽고 판단해요
3. 결과 | 반복되는 판단과 사용자 의견을 모아요
! 4. 업데이트 | 사람은 새로운 사례만 검토하고 문서를 고쳐요
loop: 고친 규칙은 다음 판단부터 바로 적용돼요
\`\`\`

\`\`\`steps
1. Draft
2. Internal review | Two people read it
3. Legal
4. Translation | Korean and Japanese
5. Publish
6. Measure | Compare with last month
\`\`\`

\`\`\`flow
둘러보기 -> 입주하기 -> 거주하기 -> 퇴거하기 -> 다시 둘러보기
\`\`\`

## 두 경로는 어떻게 다른가

\`\`\`compare
title: 돈을 누가 보관하고 누가 정산하나
## 개인 판매자
1. 지갑 결제 | 에스크로에 보관
2. 구매 확정 | 배송 완료 48시간 뒤
! 3. 정산 | 판매자 계좌로 입금
## 사업자 판매자
1. 카드 결제 | 결제사가 보관
2. 구매 확정 | 배송 완료 48시간 뒤
3. 정산 | 결제사가 사업자 계좌로 입금
4. 세금계산서 | 다음 달 10일까지 발행
\`\`\`

| 항목 | 개인 | 사업자 |
| --- | --- | --- |
| 보관 | 에스크로 | 결제사 |
| 확정 | 48시간 | 48시간 |
| 수수료 | 3.3% | 2.9% |
| 정산일 | 다음 날 | 매주 수요일 |

## 숫자는 어떻게 변했나

\`\`\`bars
title: 하루 주문 수
unit: 건
note: 10월 28일은 오전 9시까지만 집계했어요
10월 24일: 1,043
10월 25일: -
! 10월 26일: 1,252
10월 27일: 834
10월 28일: 71
\`\`\`

\`\`\`trend
title: Reply rate
unit: %
Oct 21: 58
Oct 22: 61.5
Oct 23: 60
Oct 24: -
Oct 25: 66
Oct 26: 64
! Oct 27: 72.5
\`\`\`

\`\`\`trend
title: 구독자가 8월에 가장 많이 줄었다가 다시 늘었어요
unit: 명
5월: 420
6월: 130
7월: -60
! 8월: -210
9월: 35
10월: 380
\`\`\`

\`\`\`trend
title: Daily signups over 20 days
Oct 1: 120
Oct 2: 132
Oct 3: 101
Oct 4: 134
Oct 5: 190
Oct 6: 230
Oct 7: 210
Oct 8: 182
Oct 9: 191
Oct 10: 234
Oct 11: 290
Oct 12: 330
Oct 13: 310
Oct 14: 312
Oct 15: 301
Oct 16: 334
! Oct 17: 390
Oct 18: 330
Oct 19: 320
Oct 20: 340
\`\`\`

## 색 고르기

\`\`\`steps
color: red
1. 접수 | color: red
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`steps
color: orange
1. 접수 | color: orange
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`steps
color: yellow
1. 접수 | color: yellow
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`steps
color: green
1. 접수 | color: green
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`steps
color: blue
1. 접수 | color: blue
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`steps
color: purple
1. 접수 | color: purple
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`steps
color: gray
1. 접수 | color: gray
! 2. 확인 | 강조한 단계
3. 완료
\`\`\`

\`\`\`sequence
color: purple
구매자 -> 주문 서버: 주문하기
! 주문 서버: 재고 확인
주문 서버 --> 구매자: 완료
\`\`\`

\`\`\`flow
color: green
신청 -> 심사 -> 승인
\`\`\`

\`\`\`bars
color: orange
1월: 12
! 2월: 31
3월: 24
\`\`\`

## A block with a mistake

\`\`\`steps
1. Collect requests
3. Pick one | Step 2 is missing
\`\`\`
`;

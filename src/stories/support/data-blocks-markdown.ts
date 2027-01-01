/**
 * Document that uses every data block, including one that fails to parse.
 */
export const dataBlocksMarkdown = `## 누가 무엇을 보내나

동네 도서관에 없는 책은 옆 동네에서 빌려 와요. [책이 도착한 뒤에 찾으러 가면 돼요.](#md-mark:) 그래서 도서관까지 갔다가 빈손으로 돌아올 일이 없어요.

\`\`\`sequence
title: 동네에 없는 책을 옆 동네 도서관에서 빌려 오는 순서
actors: 나, 동네 도서관, 옆 동네 도서관
나 -> 동네 도서관: 읽고 싶은 책 신청하기
동네 도서관: 책장과 반납함을 다시 확인
동네 도서관: 먼저 기다리는 사람 확인
동네 도서관 -> 옆 동네 도서관: 책 보내 달라고 부탁
옆 동네 도서관 --> 동네 도서관: 책 도착
! 동네 도서관: 책이 도착했을 때만 자리에 맡아 두기
동네 도서관 --> 나: 찾으러 올 날짜 또는 빌릴 수 없다는 안내
\`\`\`

\`\`\`sequence
title: Five actors, and an arrow that crosses other lifelines
actors: Me, Friend, Baker, Host, Florist
Me -> Friend: Plan the party
Friend -> Baker: Ask about the cake: is it free of nuts?
Baker --> Friend: Pickup time
! Friend -> Florist: Ask for tulips -> before the shop closes
Florist --> Me: Photo
Host: Set the table
\`\`\`

## 어떤 순서로 진행되나

\`\`\`steps
title: 물 줄 때는 흙을 만져 보면 알 수 있어요
1. 흙 만져 보기 | 손가락 한 마디까지 말랐는지 봐요
2. 물 주기 | 화분 아래로 물이 나올 때까지 천천히 줘요
3. 바람 쐬기 | 창가에 두고 겉흙을 말려요
! 4. 적어 두기 | 흙이 다시 마를 때까지 며칠 걸렸는지 적어요
loop: 적어 둔 날짜에 맞춰 다시 흙을 만져 봐요
\`\`\`

\`\`\`steps
1. Mix
2. First rise | Two hours in a warm spot
3. Shape
4. Second rise | Covered with a cloth
5. Bake
6. Taste | Compare with the last loaf
\`\`\`

\`\`\`flow
씨앗 심기 -> 싹 틔우기 -> 꽃 피우기 -> 열매 따기 -> 다시 씨앗 심기
\`\`\`

## 두 경로는 어떻게 다른가

\`\`\`compare
title: 같은 원두도 우리는 시간이 달라요
## 핸드드립
1. 원두 갈기 | 중간 굵기로
2. 물 붓기 | 뜨거운 물로 3분
! 3. 마시기 | 식기 전에 바로
## 콜드브루
1. 원두 갈기 | 굵게
2. 물에 담그기 | 냉장고에서 12시간
3. 거르기 | 종이 필터로 천천히
4. 마시기 | 얼음을 넣고 일주일 안에
\`\`\`

| 항목 | 핸드드립 | 콜드브루 |
| --- | --- | --- |
| 원두 | 20g | 60g |
| 물 | 300ml | 600ml |
| 굵기 | 중간 | 굵게 |
| 보관 | 바로 마시기 | 냉장고에서 일주일 |

## 상황에 따라 어디로 가나

\`\`\`branch
title: 잎이 처진 화분 살펴보기
? 흙이 말랐나요?
- 예: 물 주기 | 아래로 물이 나올 때까지
- 아니오: next
? 햇빛이 드는 자리인가요?
! - 아니오: 창가로 옮기기 | 하루 네 시간쯤
- 예: 분갈이하기 | 뿌리가 찼을 수 있어요
\`\`\`

\`\`\`branch
title: Long answers wrap, and one question is enough
? When do you want to visit the library next town over?
- A weekday before 18:00: Take bus 12 | It stops right in front of the library
- A weekday evening: Ride a bike
- The weekend: Walk along the river with a friend, and stop at the market on the way back home | 45 minutes
\`\`\`

## 결과부터 볼게요

\`\`\`stats
title: 한 달 동안 달린 결과
! 가장 긴 거리: 8.2km | 지난달 5.0km
1km 기록: 5분 40초 | 지난달 6분 30초
달린 날: 14일 | 지난달 9일
\`\`\`

\`\`\`share
title: 쉬는 날의 절반 가까이는 잠을 자요
unit: %
! 잠: 46
산책: 28
요리: 17
기타: 9
\`\`\`

\`\`\`share
title: What I read this month
layout: bar
unit: pages
note: Oct 1 to 31
Novels: 1,240
Essays: 860
Comics: 415
Poems: 212
Magazines: 96
\`\`\`

\`\`\`bars
title: 월별 읽은 쪽수
layout: column
unit: 쪽
5월: 820
6월: 910
7월: 1,040
8월: 980
! 9월: 1,290
10월: 1,180
\`\`\`

\`\`\`bars
title: 12 months need a wide screen, and lie down on a phone
layout: column
Jan: 1,820
Feb: 1,910
Mar: 2,040
Apr: 1,980
May: 2,290
Jun: 2,180
Jul: 2,240
Aug: -
Sep: 2,410
Oct: 2,520
! Nov: 2,900
Dec: 2,610
\`\`\`

\`\`\`bars
title: 계절마다 작년보다 더 많이 걸었어요
series: 작년, ! 올해
봄: 42 | 58
여름: 51 | 64
가을: 48 | 79
겨울: 60 | 92
\`\`\`

\`\`\`bars
title: How long it takes to get there
series: Bus, Bike, Walk
unit: min
layout: row
Library: 12 | 8 | 45
Market: 9 | 6 | 38
Beach: 14 | - | 52
\`\`\`

\`\`\`bars
title: 토마토 덕분에 텃밭 수확이 늘었어요
layout: stacked
series: 토마토, 오이, 고추
7월: 40 | 22 | 10
8월: 44 | 25 | 14
9월: 51 | 26 | 19
10월: 58 | 30 | 22
\`\`\`

\`\`\`bars
title: Five parts with the rest in gray
layout: stacked
series: Morning, Noon, Evening, Night, Other
unit: steps
Weekends and holidays: 1,200 | 640 | 310 | 90 | 40
Weekdays: 980 | 710 | 260 | 120 | 25
Rainy days: 430 | 220 | 180 | 60 | 0
\`\`\`

\`\`\`trend
title: 아침 자유투 성공률이 7월부터 앞서요
unit: %
series: ! 아침 연습, 저녁 연습
5월: 31 | 32
6월: 33 | 31
7월: 38 | 33
8월: 44 | 32
9월: 49 | 34
10월: 56 | 33
\`\`\`

\`\`\`trend
title: Three lines keep their own colors
unit: %
series: Free throws, Long jump shots, Layups
May: 30 | 41 | 22
Jun: 34 | 38 | 29
Jul: 33 | 43 | 27
Aug: 41 | 40 | -
Sep: 47 | 44 | 33
Oct: 56 | 45 | 44
\`\`\`

\`\`\`trend
title: 선이 다섯 개면 하나만 색을 써요
unit: 권
series: ! 소설, 에세이, 만화, 시집, 잡지
5월: 30 | 41 | 22 | 35 | 26
6월: 34 | 38 | 29 | 31 | 24
7월: 33 | 43 | 27 | 36 | 20
8월: 41 | 40 | 35 | 28 | 22
9월: 47 | 44 | 33 | 30 | 17
10월: 56 | 45 | 36 | 26 | 25
\`\`\`

## 숫자는 어떻게 변했나

\`\`\`bars
title: 하루 걸음 수
unit: 보
note: 10월 28일은 오전 9시까지만 셌어요
10월 24일: 1,043
10월 25일: -
! 10월 26일: 1,252
10월 27일: 834
10월 28일: 71
\`\`\`

\`\`\`trend
title: Free throws made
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
title: 읽은 쪽수가 8월에 가장 많이 줄었다가 다시 늘었어요
unit: 쪽
5월: 420
6월: 130
7월: -60
! 8월: -210
9월: 35
10월: 380
\`\`\`

\`\`\`trend
title: Birds counted over 20 days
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

## 직접 그려야 보이는 것

\`\`\`svg
title: 책상을 창가로 옮기면 낮에 불을 켜지 않아도 돼요
note: 점선은 정오에 햇빛이 닿는 곳이고, 벽에서 1.2m예요. 벽 색은 실제로 칠한 색이에요
<svg viewBox="0 0 360 194">
  <g>
    <text class="bold mid" x="84" y="18">옮기기 전</text>
    <rect x="8" y="32" width="152" height="14" fill="#e8d9b5" />
    <rect class="box" x="8" y="46" width="152" height="140" />
    <line class="thick sub" x1="8" y1="84" x2="8" y2="148" />
    <line class="dash sub" x1="76" y1="46" x2="76" y2="186" />
    <text class="small sub" x="18" y="120">창문</text>
    <rect class="box sub" x="96" y="94" width="52" height="44" />
    <text class="small sub mid" x="122" y="120">책상</text>
  </g>
  <g transform="translate(192 0)">
    <text class="bold mid" x="84" y="18">옮긴 뒤</text>
    <rect x="8" y="32" width="152" height="14" fill="#e8d9b5" />
    <rect class="box" x="8" y="46" width="152" height="140" />
    <line class="thick sub" x1="8" y1="84" x2="8" y2="148" />
    <line class="dash sub" x1="76" y1="46" x2="76" y2="186" />
    <rect class="box accent" x="16" y="94" width="52" height="44" />
    <text class="small accent bold mid" x="42" y="120">책상</text>
  </g>
  <path class="arrow" d="M166 116H194" />
</svg>
\`\`\`

\`\`\`svg
title: (3, 2)는 오른쪽으로 3칸, 위로 2칸 간 곳이에요
<svg viewBox="0 0 360 236">
  <desc>가로축과 세로축이 있는 좌표 평면에 점 하나가 있고, 두 축까지 점선이 이어져 있어요.</desc>
  <g class="arrow">
    <path d="M40 200H332" />
    <path d="M60 220V28" />
  </g>
  <g class="sub small">
    <text class="end" x="52" y="215">0</text>
    <g class="mid">
      <text x="120" y="218">1</text>
      <text x="180" y="218">2</text>
      <text x="240" y="218">3</text>
      <text x="300" y="218">4</text>
    </g>
    <g class="end">
      <text x="50" y="144">1</text>
      <text x="50" y="84">2</text>
    </g>
  </g>
  <text x="340" y="205">x</text>
  <text class="mid" x="60" y="17">y</text>
  <g class="dash accent">
    <path d="M240 200V80" />
    <path d="M60 80H240" />
  </g>
  <circle class="accent" cx="240" cy="80" r="6" />
  <text class="big bold accent" x="252" y="72">(3, 2)</text>
</svg>
\`\`\`

\`\`\`svg
title: Ease-out covers most of the distance early, then slows down
note: Both take 0.5 seconds. Each dot is the position after another 0.1 seconds
color: green
<svg viewBox="0 0 360 276">
  <g class="arrow">
    <path d="M40 200H344" />
    <path d="M40 200V16" />
  </g>
  <text class="small sub end" x="344" y="218">Time</text>
  <text class="small sub" x="48" y="22">Distance</text>
  <path class="dash sub" d="M40 200L320 40" />
  <text class="small sub" x="206" y="130">Steady speed</text>
  <path class="thick accent" d="M40 200C40 112 130 40 320 40" />
  <text class="bold accent" x="76" y="60">Ease-out</text>
  <text class="small sub" x="40" y="246">Position</text>
  <g class="accent">
    <circle cx="40" cy="264" r="4" />
    <circle cx="223" cy="264" r="4" />
    <circle cx="275" cy="264" r="4" />
    <circle cx="302" cy="264" r="4" />
    <circle cx="316" cy="264" r="4" />
    <circle cx="320" cy="264" r="4" />
  </g>
</svg>
\`\`\`

An \`svg\` fence without \`title:\` or \`note:\` stays code.

\`\`\`svg
<svg viewBox="0 0 24 24">
  <path d="M4 12h16" />
</svg>
\`\`\`

## 색 고르기

\`\`\`steps
color: red
1. 씨앗 | color: red
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`steps
color: orange
1. 씨앗 | color: orange
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`steps
color: yellow
1. 씨앗 | color: yellow
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`steps
color: green
1. 씨앗 | color: green
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`steps
color: blue
1. 씨앗 | color: blue
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`steps
color: purple
1. 씨앗 | color: purple
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`steps
color: gray
1. 씨앗 | color: gray
! 2. 새싹 | 강조한 단계
3. 열매
\`\`\`

\`\`\`sequence
color: purple
나 -> 도서관: 책 신청하기
! 도서관: 책장 확인
도서관 --> 나: 도착
\`\`\`

\`\`\`flow
color: green
반죽 -> 발효 -> 굽기
\`\`\`

\`\`\`bars
color: orange
1월: 12
! 2월: 31
3월: 24
\`\`\`

## A block with a mistake

\`\`\`steps
1. Mix the dough
3. Bake it | Step 2 is missing
\`\`\`
`;

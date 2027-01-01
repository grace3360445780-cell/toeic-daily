/* 토익 데일리 · 문법 도표 (마인드맵 · 흐름도 · 표 · 비교 카드)
   여러 단원을 가로질러 한눈에 묶어 보는 정리. 모든 내용은 이 앱을 위해 새로 쓴 것입니다.
   블록: mind {c, sub, br:[{t, items, ex}]} · flow {steps:[{q, opts:[[답, 결과]], go}], end}
         table {cap, head, rows} · cards {items:[{t, d, list}]} · note {items} */
window.TDIAG = [
  { id: "pos", th: "mind", t: "품사 자리 찾기", d: "빈칸 앞뒤만 보고 명사·형용사·부사·동사 고르기", units: ["u01", "u02", "u04", "u05"],
    blocks: [
      { type: "mind", c: "빈칸 앞뒤를 보면\n품사가 보여요", sub: "Part 5에서 가장 많이 나오는 유형", br: [
        { t: "명사 자리", items: ["**a / the / 소유격** 뒤", "**형용사** 뒤 (a detailed ___)", "**전치사** 뒤 (for ___)", "문장의 **주어 · 목적어**"], ex: "the **approval** of the budget" },
        { t: "형용사 자리", items: ["**명사 바로 앞**", "**be · become · remain** 뒤 (보어)", "**make · keep · find + 목적어** 뒤"], ex: "The plan is **feasible**." },
        { t: "부사 자리", items: ["**동사 앞뒤**, be와 p.p. / -ing 사이", "**형용사 · 부사 앞**", "문장 맨 앞 (콤마 전)", "빼도 문장이 완전하면 부사"], ex: "has been **carefully** reviewed" },
        { t: "동사 자리", items: ["**주어 뒤**에 동사가 없을 때", "**조동사 뒤**는 동사원형", "명령문은 맨 앞 원형 (Please ___)"], ex: "Please **submit** the form." }
      ] },
      { type: "table", cap: "끝을 보면 품사가 보여요", head: ["품사", "자주 나오는 끝", "예"], rows: [
        ["명사", "-tion, -ment, -ness, -ity, -ance, -sis", "extension, payment, capacity"],
        ["사람 명사", "-er, -or, -ee, -ant, -ist", "supervisor, attendee, applicant"],
        ["형용사", "-ive, -able, -ful, -ous, -al, -ic, -ent", "extensive, reliable, efficient"],
        ["부사", "형용사 + **-ly**", "extensively, reliably"],
        ["동사", "-ize, -ify, -en, -ate", "finalize, clarify, strengthen"]
      ] },
      { type: "note", items: ["**-ly인데 형용사**: friendly, costly, timely, likely, orderly → a **timely** response", "**사람 명사 vs 사물 명사**: 자리가 같으면 해석과 관사로. **an** applicant / **the** application process", "빈칸이 **완전한 문장 안**에 있으면 먼저 부사를 의심해요."] }
    ] },
  { id: "verb", th: "flow", t: "동사 형태 고르기", d: "보기가 같은 동사의 여러 모양일 때 4단계로", units: ["u01", "u06", "u07", "u08", "u09"],
    blocks: [
      { type: "flow", steps: [
        { q: "① 문장에 진짜 동사가 이미 있나요?", opts: [["있어요", "빈칸은 **준동사** 자리: to부정사 · 동명사 · 분사 중에서 골라요"], ["없어요", "빈칸이 **동사** 자리 → -ing, to ~ 보기는 지워요"]], go: "동사 자리라면" },
        { q: "② 주어가 단수인가요, 복수인가요?", opts: [["단수", "**-s** · is · was · has"], ["복수", "원형 · are · were · have"]], go: "전치사구 · 관계절은 건너뛰고 진짜 주어 찾기" },
        { q: "③ 빈칸 뒤에 목적어가 있나요?", opts: [["있어요", "**능동태** (reviewed the report)"], ["없어요", "**수동태** be + p.p. (was reviewed)"]], go: "4형식 · 5형식은 수동이어도 뒤에 명사가 남아요" },
        { q: "④ 시간 단서가 무엇인가요?", opts: [["yesterday · last · ago", "과거"], ["since · for · so far · recently", "현재완료"], ["next · soon · by + 미래", "미래 / 미래완료"]], go: null }
      ], end: "남은 보기 하나가 답. 막히면 ①부터 다시" },
      { type: "note", items: ["**자동사**(arrive, occur, rise, happen)는 수동태가 없어요 → was occurred (X)", "**a number of** + 복수 동사 · **the number of** + 단수 동사", "주어 + **전치사구**가 길면 동사 바로 앞 명사에 속지 마세요: The list **of items** ___ (is)"] }
    ] },
  { id: "tense", th: "table", t: "시제와 단서어", d: "9칸 표와 빈칸 옆에 붙는 시간 단서", units: ["u07", "u08"],
    blocks: [
      { type: "table", cap: "시제 한눈에", head: ["", "과거", "현재", "미래"], rows: [
        ["단순", "**did**\nyesterday, last week, ago, in 2020", "**do / does**\nevery day, usually, often", "**will do**\ntomorrow, next month, soon"],
        ["진행", "**was doing**\nwhen + 과거, at that time", "**am / is doing**\nnow, currently, at the moment", "**will be doing**\nthis time tomorrow"],
        ["완료", "**had done**\nby the time + 과거, before + 과거", "**have done**\nsince, for, so far, recently, over the past", "**will have done**\nby + 미래 시점, by the time + 현재"]
      ] },
      { type: "cards", items: [
        { t: "시간 · 조건 부사절", d: "when, before, after, once, as soon as, if, unless 절 안에서는", list: ["미래 대신 **현재**", "미래완료 대신 **현재완료**", "When the order **arrives**, we will call you."] },
        { t: "since와 for", d: "현재완료의 짝꿍", list: ["since + **시점** (since 2020)", "for + **기간** (for three years)", "has worked here **since** last May"] },
        { t: "by the time", d: "절의 시제로 주절이 정해져요", list: ["by the time + 과거 → **had done**", "by the time + 현재 → **will have done**"] }
      ] }
    ] },
  { id: "agree", th: "mind", t: "수일치 한눈에", d: "단수 동사인지 복수 동사인지 가르는 규칙 모음", units: ["u06", "u16"],
    blocks: [
      { type: "mind", c: "진짜 주어를\n찾으면 끝", sub: "수식어는 괄호로 묶고 건너뛰어요", br: [
        { t: "항상 단수", items: ["**each · every** + 단수 명사", "**동명사 · to부정사 · 명사절** 주어", "**불가산** 명사 (information, equipment)", "**the number of** ~"], ex: "Each employee **has** a locker." },
        { t: "항상 복수", items: ["**a number of** + 복수 명사", "**both A and B**", "**several · many · a few** + 복수"], ex: "A number of staff **are** absent." },
        { t: "가까운 쪽에 맞춤", items: ["**either A or B**", "**neither A nor B**", "**not only A but also B**", "**not A but B**"], ex: "Neither the manager nor the **clerks were** told." },
        { t: "뒤 명사에 맞춤", items: ["**some · all · most · half of** + 명사", "**the rest of** + 명사", "**분수 · 퍼센트 of** + 명사"], ex: "Most of the **budget was** spent." }
      ] },
      { type: "note", items: ["관계대명사 뒤 동사는 **선행사**에 맞춰요: a client **who has** ... / clients **who have** ...", "주어 뒤 **전치사구 · 분사구 · 관계절**은 괄호로 묶고 지워 보세요."] }
    ] },
  { id: "verbal", th: "table", t: "to부정사 · 동명사 · 분사", d: "세 준동사의 자리와 짝이 되는 동사", units: ["u10", "u11", "u12"],
    blocks: [
      { type: "table", cap: "세 준동사 비교", head: ["", "to부정사", "동명사", "분사"], rows: [
        ["모양", "to + 원형", "-ing", "-ing (능동) · p.p. (수동)"],
        ["역할", "명사 · 형용사 · 부사", "명사", "형용사"],
        ["자주 나오는 자리", "**목적**(~하기 위해), 명사 뒤 (the ability **to lead**)", "**전치사 뒤**, 주어 · 목적어", "**명사 앞뒤**, 분사구문"],
        ["토익 단서", "in order to, so as to, be able to", "전치사 + ___ + 목적어", "명사를 꾸미는지 확인"]
      ] },
      { type: "cards", items: [
        { t: "to부정사만 목적어로", d: "앞으로 할 일 느낌", list: ["want, plan, decide, hope, expect", "agree, refuse, afford, aim, strive", "**plan to expand** (O) / plan expanding (X)"] },
        { t: "동명사만 목적어로", d: "이미 하는 일 · 생각하는 일", list: ["enjoy, consider, avoid, suggest, recommend", "finish, postpone, mind, discontinue", "**consider hiring** (O) / consider to hire (X)"] },
        { t: "to가 전치사인 표현", d: "뒤에 동명사가 와요", list: ["look forward **to -ing**", "be committed / dedicated **to -ing**", "contribute **to**, object **to**, in addition **to -ing**"] },
        { t: "목적격 보어로 to", d: "5형식 동사", list: ["ask, allow, encourage, require, enable + 목적어 + **to do**", "(수동) be asked **to submit**"] }
      ] }
    ] },
  { id: "part", th: "flow", t: "-ing / -ed 분사 고르기", d: "꾸미는 명사가 하는지, 당하는지", units: ["u12"],
    blocks: [
      { type: "flow", steps: [
        { q: "① 꾸미는 명사가 그 동작을 직접 하나요?", opts: [["해요", "**-ing** (현재분사): a **growing** company, **rising** costs"], ["당해요", "**-ed** (과거분사): a **revised** schedule, the **attached** file"]], go: "감정 동사라면" },
        { q: "② 감정을 느끼는 쪽인가요, 일으키는 쪽인가요?", opts: [["사람이 느껴요", "**-ed**: **satisfied** customers, I was **impressed**"], ["원인이에요", "**-ing**: an **exciting** offer, **disappointing** results"]], go: "분사구문이라면" },
        { q: "③ 빈칸 뒤에 목적어가 있나요?", opts: [["있어요", "**-ing**: **Using** the new system, we ..."], ["없어요", "**p.p.**: **Located** near the station, the hotel ..."]], go: null }
      ], end: "주어(또는 꾸미는 명사)와의 관계가 능동이면 -ing, 수동이면 -ed" },
      { type: "table", rh: false, cap: "통째로 외우면 빠른 짝", head: ["-ed 로 굳은 것", "-ing 로 굳은 것"], rows: [
        ["**attached / enclosed** document", "**leading / existing** company"],
        ["**qualified / experienced** candidate", "**remaining / outstanding** balance"],
        ["**detailed** information", "**demanding / challenging** task"],
        ["**limited** time, **revised** policy", "**promising** applicant, **upcoming** event"]
      ] }
    ] },
  { id: "conn", th: "cards", t: "접속사 · 전치사 · 접속부사", d: "although / despite / however를 뒤 모양으로 가르기", units: ["u15", "u16", "u17"],
    blocks: [
      { type: "flow", steps: [
        { q: "빈칸 바로 뒤가 어떤 모양인가요?", opts: [["주어 + 동사 (절)", "**접속사**: although, because, while, once"], ["명사 · 동명사 (구)", "**전치사**: despite, because of, during"], ["앞 문장이 끝나고 콤마", "**접속부사**: However, Therefore"]], go: null }
      ] },
      { type: "table", cap: "뜻은 같고 품사만 다른 짝", head: ["뜻", "접속사 + 절", "전치사 + 명사", "접속부사"], rows: [
        ["양보 (~에도 불구하고)", "**although**, though, even though", "**despite**, in spite of", "however, nevertheless"],
        ["이유 (~때문에)", "**because**, since, as", "**because of**, due to, owing to", "therefore, as a result"],
        ["시간 (~동안)", "**while**", "**during**, for", "meanwhile"],
        ["조건 (~하지 않으면)", "**unless**, if ... not", "**without**, barring", "otherwise"],
        ["추가", "—", "**in addition to**, besides", "moreover, in addition, furthermore"]
      ] },
      { type: "note", items: ["**while**은 '~하는 동안'과 '반면에' 둘 다. **during**은 전치사라 뒤에 명사만.", "접속부사는 두 절을 혼자 잇지 못해요: ..., **however** we ... (X) → ; however, (O)", "**so that** + 절 (목적) · **in order to** + 원형 · **so ~ that** (결과)"] }
    ] },
  { id: "rel", th: "flow", t: "관계사 · 명사절 고르기", d: "who / which / whose / that / what / where", units: ["u18", "u19", "u20"],
    blocks: [
      { type: "flow", steps: [
        { q: "① 빈칸 앞에 꾸밀 명사(선행사)가 있나요?", opts: [["없어요", "**명사절**: what (뒤 불완전), that · whether (뒤 완전)"], ["있어요", "**관계사** → ②로"]], go: "선행사가 있다면" },
        { q: "② 빈칸 뒤 문장에서 무엇이 빠졌나요?", opts: [["주어", "**who** (사람) · **which** (사물) · that"], ["목적어", "**whom / which / that** (생략도 가능)"], ["빠진 것 없음 + 바로 명사", "**whose** + 명사"], ["빠진 것 없음", "**where · when · why** 또는 전치사 + which"]], go: null }
      ], end: "빠진 게 있으면 관계대명사, 완전하면 관계부사" },
      { type: "cards", items: [
        { t: "that을 못 쓰는 곳", d: "가장 자주 나오는 함정", list: ["**콤마 뒤**: , which (O) / , that (X)", "**전치사 뒤**: in which (O) / in that (X)"] },
        { t: "what vs that", d: "둘 다 명사절", list: ["**what** + 불완전: **What** we need is time.", "**that** + 완전: We know **that** it works."] },
        { t: "복합관계사", d: "-ever", list: ["**whoever** (누구든) + 동사", "**whatever** (무엇이든), **however** + 형용사"] }
      ] }
    ] },
  { id: "if", th: "table", t: "가정법 · 당위의 원형", d: "if 절 모양과 should가 숨은 that절", units: ["u13", "u14", "u22"],
    blocks: [
      { type: "table", cap: "가정법 세 가지", head: ["상황", "if 절", "주절", "도치"], rows: [
        ["지금 사실과 반대", "If + **과거** (were)", "would + 원형", "**Were** I you, ..."],
        ["과거 사실과 반대", "If + **had p.p.**", "would **have p.p.**", "**Had** I known, ..."],
        ["혹시라도 (미래)", "If + **should** + 원형", "명령문 · will", "**Should** you have questions, ..."]
      ] },
      { type: "cards", items: [
        { t: "당위의 that절 = 원형", d: "should가 생략돼요", list: ["suggest, recommend, request, require, insist, ask", "It is **important / essential / necessary** that", "that he **submit** (O) / submits (X)"] },
        { t: "조건 접속사", d: "if 말고도", list: ["**unless** (~하지 않으면)", "**provided / providing (that)**", "**as long as**, **in case** (~할 경우를 대비해)"] }
      ] }
    ] },
  { id: "comp", th: "table", t: "비교 구문", d: "원급 · 비교급 · 최상급과 자주 나오는 표현", units: ["u21", "u22"],
    blocks: [
      { type: "table", cap: "세 가지 비교", head: ["", "모양", "단서", "예"], rows: [
        ["원급", "as + 원급 + as", "as ___ as, twice as", "as **efficient** as the old one"],
        ["비교급", "-er / more + than", "**than**, much · even · far · still (강조)", "**much faster** than expected"],
        ["최상급", "the -est / most", "**of / in** + 범위, ever, **one of the** + 복수", "the **most reliable** of all"]
      ] },
      { type: "cards", items: [
        { t: "강조 부사", d: "비교급 앞", list: ["**much, even, far, still, a lot** + 비교급", "**very** + 비교급 (X)"] },
        { t: "the 비교급, the 비교급", d: "~할수록 더 ~하다", list: ["**The sooner** you apply, **the better** your chances."] },
        { t: "자주 나오는 표현", d: "통째로", list: ["**no later than** (늦어도 ~까지)", "**more than** (~이상), **rather than** (~보다는)", "비교급 + than **any other** + 단수 명사"] }
      ] }
    ] }
];

/**
 * fixtures ↔ 타입 컴파일 검증 장치 (담당 A)
 *
 * JSON import는 TypeScript가 리터럴 유니온("interview" 등)을 string으로
 * 넓혀 버리므로, 구조(필드명·중첩·null 허용)만 검증하는 Widen 타입을 쓴다.
 * → 필드명 오타·누락·nullability 불일치는 여기서 컴파일 에러로 잡힌다.
 * → 리터럴 값 검증(mode가 정확히 "interview"인지)은 렌더링 코드에서 자연히 검증됨.
 *
 * npm run build 통과 = fixtures와 타입 구조가 일치한다는 증명.
 */
import type { TurnResult } from "@/types/turn";
import type { DocParseOutput, SessionSummary } from "@/types/session";

import turnSuccess from "./turn_success.json";
import turnExtended from "./turn_extended.json";
import turnPartial from "./turn_partial.json";
import turnFailed from "./turn_failed.json";
import summaryFirst from "./summary_first.json";
import summaryRepeat from "./summary_repeat.json";
import docParseOutput from "./doc_parse_output.json";

/** 리터럴 유니온 → 원시 타입으로 넓힌 구조 검증용 타입 */
type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends Array<infer U>
        ? Widen<U>[]
        : T extends object
          ? { [K in keyof T]: Widen<T[K]> }
          : T;

// ── 구조 검증 (컴파일 에러가 나면 fixtures 또는 타입이 계약과 어긋난 것) ──
const _turnSuccess: Widen<TurnResult> = turnSuccess;
const _turnExtended: Widen<TurnResult> = turnExtended;
const _turnPartial: Widen<TurnResult> = turnPartial;
const _turnFailed: Widen<TurnResult> = turnFailed;
const _summaryFirst: Widen<SessionSummary> = summaryFirst;
const _summaryRepeat: Widen<SessionSummary> = summaryRepeat;
const _docParseOutput: Widen<DocParseOutput> = docParseOutput;

/** 화면에서 쓸 때는 타입 단언된 export를 import (B·C용) */
export const fixtures = {
  turnSuccess: turnSuccess as unknown as TurnResult,
  turnExtended: turnExtended as unknown as TurnResult,
  turnPartial: turnPartial as unknown as TurnResult,
  turnFailed: turnFailed as unknown as TurnResult,
  summaryFirst: summaryFirst as unknown as SessionSummary,
  summaryRepeat: summaryRepeat as unknown as SessionSummary,
  docParseOutput: docParseOutput as unknown as DocParseOutput,
};

void _turnSuccess;
void _turnExtended;
void _turnPartial;
void _turnFailed;
void _summaryFirst;
void _summaryRepeat;
void _docParseOutput;

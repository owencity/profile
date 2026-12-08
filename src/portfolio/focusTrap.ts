/**
 * 모달 안에서 Tab/Shift+Tab을 눌렀을 때 다음에 포커스할 요소의 인덱스.
 * current가 -1이면(모달 안 요소가 아닌 곳, 예: 스크롤 영역 자체) Tab은 처음, Shift+Tab은 끝으로 간다.
 * 끝에서 Tab은 처음으로, 처음에서 Shift+Tab은 끝으로 감싼다.
 */
export function nextFocusIndex(current: number, length: number, backwards: boolean): number {
  if (length <= 0) return -1
  if (current < 0 || current >= length) return backwards ? length - 1 : 0
  if (backwards) return current === 0 ? length - 1 : current - 1
  return current === length - 1 ? 0 : current + 1
}

# 할일 관리 앱 (Todo List App)

Firebase Realtime Database를 사용한 실시간 할일 관리 웹 애플리케이션입니다.

## 기능

- ✅ 할일 추가
- ✏️ 할일 수정
- 🗑️ 할일 삭제
- ✅ 완료 상태 토글
- 🔍 필터링 (전체/진행중/완료)
- 📊 통계 표시
- 🔄 실시간 동기화

## 기술 스택

- HTML
- CSS
- JavaScript (ES6 Modules)
- Firebase Realtime Database

## 사용 방법

1. `index.html` 파일을 브라우저에서 열기
2. 할일을 입력하고 "추가" 버튼 클릭
3. 할일을 체크박스로 완료 처리
4. 수정/삭제 버튼으로 할일 관리

## Firebase 설정

Firebase Realtime Database 보안 규칙 설정이 필요합니다:

```json
{
  "rules": {
    "todos": {
      ".read": true,
      ".write": true
    }
  }
}
```

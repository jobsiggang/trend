# GitHub 푸시 가이드

현재 Git 저장소가 준비되었습니다. GitHub에 푸시하려면 아래 중 하나를 선택하세요.

## 🔐 옵션 1: GitHub Personal Access Token (권장)

### 1단계: GitHub PAT 생성
1. GitHub 로그인 → Settings → Developer settings → Personal access tokens
2. "Tokens (classic)" 클릭
3. "Generate new token" 클릭
4. 아래 권한 선택:
   - ✅ repo (전체)
   - ✅ workflow
5. 토큰 복사

### 2단계: Git에 저장
```bash
# Windows: Git Credential Manager 설정
cd C:\Users\goala\Documents\api
git config --global credential.helper manager

# 다시 푸시 시도
git push -u origin main
# 프롬프트에서 PAT를 비밀번호로 입력
```

### 3단계: 푸시
```bash
git push -u origin main
```

---

## 🔑 옵션 2: SSH Key

### 1단계: SSH 키 생성
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
# 기본 위치에 저장 (Enter)
```

### 2단계: GitHub에 공개키 추가
1. GitHub Settings → SSH and GPG keys
2. "New SSH key" 클릭
3. 아래 파일의 내용 복사해서 추가:
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

### 3단계: Git 설정
```bash
cd C:\Users\goala\Documents\api
git remote remove origin
git remote add origin git@github.com:jobsiggang/trend.git
git push -u origin main
```

---

## ⚡ 현재 상태

```bash
# 현재 디렉토리
cd C:\Users\goala\Documents\api

# 커밋된 파일 확인
git log --oneline

# 리모트 확인
git remote -v

# 푸시 준비 상태
git status
```

---

## 🚀 푸시 준비 완료!

```bash
# 푸시 실행
cd C:\Users\goala\Documents\api
git push -u origin main
```

### 위의 옵션 1 또는 2를 완료한 후 위 명령어를 실행하면 GitHub에 푸시됩니다.

---

## ✅ 푸시 후 Vercel 배포

1. [vercel.com](https://vercel.com) 로그인
2. "Add New..." → "Project"
3. GitHub 저장소 선택: `trend`
4. Environment Variables 설정:
   - **Key:** `KAKAO_API_KEY`
   - **Value:** `ae254ada75303708017e804c98c90577`
5. 배포 시작!

---

**더 필요한 도움이 있으면 알려주세요!** 💬

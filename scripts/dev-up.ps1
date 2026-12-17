<#
.SYNOPSIS
  로컬 개발 환경을 순서대로 기동한다.
  DB(Docker) -> office-app(8080) -> homepage-app(8081) -> office-web(5173) -> homepage-web(5500)

.DESCRIPTION
  - 각 앱은 별도 PowerShell 창에서 실행된다. 창을 닫으면 해당 앱이 종료된다.
  - 이미 응답 중인 앱(포트 사용 중)은 건너뛴다.
  - node_modules가 없으면 npm install을 먼저 실행한다.
  - 실행한 창의 PID는 .dev/pids.txt에 기록되어 dev-down.ps1이 종료할 때 사용한다.

.EXAMPLE
  scripts\dev-up.cmd
  scripts\dev-up.cmd -NoHomepage
  scripts\dev-up.cmd -NoWeb -Open
#>
param(
    [switch]$NoHomepage,   # homepage-app, homepage-web 생략
    [switch]$NoWeb,        # React 개발 서버 생략 (백엔드만)
    [switch]$Open,         # 기동 후 브라우저 열기
    [int]$DbTimeoutSec = 90,
    [int]$AppTimeoutSec = 240
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$StateDir = Join-Path $Root '.dev'
$PidFile = Join-Path $StateDir 'pids.txt'
New-Item -ItemType Directory -Force -Path $StateDir | Out-Null

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "    $msg" -ForegroundColor Green }
function Write-Warn2($msg){ Write-Host "    $msg" -ForegroundColor Yellow }

function Invoke-Native([scriptblock]$Block) {
    # Windows PowerShell 5.1은 외부 명령의 stderr 출력(경고 포함)을 ErrorRecord로 바꾸고,
    # ErrorActionPreference=Stop이면 그 자리에서 스크립트를 멈춘다.
    # 외부 명령은 이 함수로 감싸 Continue로 실행하고, 성공 여부는 $LASTEXITCODE로 판단한다.
    $ErrorActionPreference = 'Continue'
    & $Block
}

function Assert-Command($name, $hint) {
    if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
        throw "'$name' 명령을 찾을 수 없습니다. $hint"
    }
}

function Test-Url($url) {
    try {
        $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3
        return ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500)
    } catch {
        return $false
    }
}

function Wait-Url($url, $timeoutSec, $label) {
    $deadline = (Get-Date).AddSeconds($timeoutSec)
    Write-Host "    $label 응답 대기 중 ($url, 최대 ${timeoutSec}초)" -NoNewline
    while ((Get-Date) -lt $deadline) {
        if (Test-Url $url) { Write-Host ''; Write-Ok "$label 준비 완료"; return }
        Write-Host '.' -NoNewline
        Start-Sleep -Seconds 3
    }
    Write-Host ''
    throw "$label 이(가) ${timeoutSec}초 안에 응답하지 않았습니다. '$label' 창의 로그를 확인하세요."
}

function Start-Window($title, $workDir, $command) {
    # 새 PowerShell 창에서 실행. -NoExit로 오류가 나도 로그를 볼 수 있게 둔다.
    $script = "`$Host.UI.RawUI.WindowTitle = 'miworks: $title'; Set-Location -LiteralPath '$workDir'; $command"
    $p = Start-Process -FilePath 'powershell.exe' `
        -ArgumentList @('-NoExit', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', $script) `
        -PassThru
    Add-Content -Path $PidFile -Value "$($p.Id) $title"
    Write-Ok "'$title' 창 실행 (PID $($p.Id))"
}

# ---------------------------------------------------------------- 사전 점검
Write-Step '사전 점검'
Assert-Command 'docker' 'Docker Desktop 또는 Rancher Desktop을 설치하고 실행하세요.'
Assert-Command 'java'   'JDK 21을 설치하고 PATH(또는 JAVA_HOME)를 설정하세요.'
if (-not $NoWeb) { Assert-Command 'npm' 'Node.js 20 이상을 설치하세요.' }
Invoke-Native { docker info *> $null }
if ($LASTEXITCODE -ne 0) { throw 'Docker 엔진이 실행 중이 아닙니다. Docker/Rancher Desktop을 먼저 켜세요.' }
Write-Ok ('docker, java' + $(if (-not $NoWeb) { ', npm' } else { '' }) + ' 확인')

# ---------------------------------------------------------------- 1. DB
Write-Step '1/5 PostgreSQL (Docker, 호스트 5433)'
Push-Location (Join-Path $Root 'docker')
try {
    Invoke-Native { docker compose up -d }
    if ($LASTEXITCODE -ne 0) { throw 'docker compose up 실패' }
} finally { Pop-Location }

$deadline = (Get-Date).AddSeconds($DbTimeoutSec)
Write-Host "    DB healthcheck 대기 중 (최대 ${DbTimeoutSec}초)" -NoNewline
$healthy = $false
while ((Get-Date) -lt $deadline) {
    $status = Invoke-Native { docker inspect -f '{{.State.Health.Status}}' miworks-postgres 2>$null }
    if ($status -eq 'healthy') { $healthy = $true; break }
    Write-Host '.' -NoNewline
    Start-Sleep -Seconds 2
}
Write-Host ''
if (-not $healthy) { throw "DB가 ${DbTimeoutSec}초 안에 healthy 상태가 되지 않았습니다. 'docker logs miworks-postgres'로 확인하세요." }
Write-Ok 'DB 준비 완료 (localhost:5433/miworks)'

# ---------------------------------------------------------------- 2. office-app
Write-Step '2/5 office-app (8080, Flyway 마이그레이션 실행)'
$officeHealth = 'http://localhost:8080/api/health'
if (Test-Url $officeHealth) {
    Write-Warn2 '이미 실행 중이라 건너뜁니다.'
} else {
    Start-Window 'office-app' $Root '.\gradlew.bat :office-app:bootRun'
    Wait-Url $officeHealth $AppTimeoutSec 'office-app'
}

# ---------------------------------------------------------------- 3. homepage-app
$homeHealth = 'http://localhost:8081/api/health'
if ($NoHomepage) {
    Write-Step '3/5 homepage-app 생략 (-NoHomepage)'
} else {
    Write-Step '3/5 homepage-app (8081)'
    if (Test-Url $homeHealth) {
        Write-Warn2 '이미 실행 중이라 건너뜁니다.'
    } else {
        Start-Window 'homepage-app' $Root '.\gradlew.bat :homepage-app:bootRun'
        Wait-Url $homeHealth $AppTimeoutSec 'homepage-app'
    }
}

# ---------------------------------------------------------------- 4~5. React
$webs = @()
if (-not $NoWeb) {
    $webs += @{ Name = 'office-web'; Url = 'http://localhost:5173/' }
    if (-not $NoHomepage) { $webs += @{ Name = 'homepage-web'; Url = 'http://127.0.0.1:5500/' } }
}
$i = 4
foreach ($w in $webs) {
    Write-Step "$i/5 $($w.Name) ($($w.Url))"
    $url = $w.Url
    if (Test-Url $url) {
        Write-Warn2 '이미 실행 중이라 건너뜁니다.'
    } else {
        $dir = Join-Path $Root $w.Name
        $cmd = "if (-not (Test-Path node_modules)) { Write-Host 'node_modules 없음: npm install 실행'; npm install; if (`$LASTEXITCODE -ne 0) { throw 'npm install 실패' } }; npm run dev"
        Start-Window $w.Name $dir $cmd
        Wait-Url $url $AppTimeoutSec $w.Name
    }
    $i++
}
if ($NoWeb) { Write-Step '4~5/5 React 개발 서버 생략 (-NoWeb)' }

# ---------------------------------------------------------------- 요약
Write-Step '기동 완료'
Write-Host '    office-app   : http://localhost:8080/api/health'
if (-not $NoHomepage) { Write-Host '    homepage-app : http://localhost:8081/api/health' }
if (-not $NoWeb) {
    Write-Host '    office-web   : http://localhost:5173'
    if (-not $NoHomepage) { Write-Host '    homepage-web : http://127.0.0.1:5500' }
}
Write-Host '    종료: scripts\dev-down.cmd'

if ($Open -and -not $NoWeb) {
    Start-Process 'http://localhost:5173'
    if (-not $NoHomepage) { Start-Process 'http://127.0.0.1:5500' }
}

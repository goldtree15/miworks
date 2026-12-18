<#
.SYNOPSIS
  로컬 개발 환경을 순서대로 기동한다.
  DB(Docker) -> office-app(8080) -> homepage-app(8081) -> office-web(5173) -> homepage-web(5500)

.DESCRIPTION
  - 기본: 각 앱을 창 없이 백그라운드로 실행하고, 출력은 .dev/logs/<앱>.log에 남긴다.
    모두 준비되면 이 스크립트는 끝나고 창도 남지 않는다. 종료는 dev-down.
  - -ShowWindows: 예전처럼 앱마다 PowerShell 창을 띄운다(창을 닫으면 그 앱이 종료).
  - JDK 21이 아니면 %USERPROFILE%\.jdks 등에서 JDK 21을 찾아 이번 실행에만 사용한다.
  - 이미 응답 중인 앱은 건너뛰고, node_modules가 없으면 npm install을 먼저 실행한다.
  - 실행한 프로세스 PID는 .dev/pids.txt에 기록되어 dev-down.ps1이 종료할 때 사용한다.
  - -NoBackend: DB와 React만 띄운다. office-app, homepage-app은 IntelliJ에서 실행해
    Run 창에서 로그를 실시간으로 본다(.run/ 공유 실행 구성, README 참고).

.EXAMPLE
  scripts\dev-up.cmd
  scripts\dev-up.cmd -ShowWindows
  scripts\dev-up.cmd -NoHomepage
  scripts\dev-up.cmd -NoWeb -Open
  scripts\dev-up.cmd -NoBackend
#>
param(
    [switch]$NoHomepage,   # homepage-app, homepage-web 생략
    [switch]$NoWeb,        # React 개발 서버 생략 (백엔드만)
    [switch]$NoBackend,    # office-app, homepage-app 생략 (IntelliJ에서 실행)
    [switch]$Open,         # 기동 후 브라우저 열기
    [switch]$ShowWindows,  # 앱마다 PowerShell 창 띄우기 (기본은 창 없이 백그라운드)
    [int]$DbTimeoutSec = 90,
    [int]$AppTimeoutSec = 240
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$StateDir = Join-Path $Root '.dev'
$LogDir = Join-Path $StateDir 'logs'
$PidFile = Join-Path $StateDir 'pids.txt'
# 전체 경로로 호출한다. NoDefaultCurrentDirectoryInExePath가 설정된 환경에서는 cmd가 현재 폴더의 gradlew.bat을 이름만으로 찾지 못한다.
$Gradlew = Join-Path $Root 'gradlew.bat'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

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

function Get-JavaMajor($javaExe) {
    if (-not $javaExe) { return $null }
    # 'Picked up JAVA_TOOL_OPTIONS' 같은 줄이 먼저 나올 수 있어 version 줄을 골라낸다.
    $first = Invoke-Native { & $javaExe -version 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match 'version "' } | Select-Object -First 1 }
    if ("$first" -match 'version "(\d+)(\.(\d+))?') {
        $major = [int]$Matches[1]
        if ($major -eq 1 -and $Matches[3]) { $major = [int]$Matches[3] }
        return $major
    }
    return $null
}

function Use-Jdk21 {
    # Gradle(8.11)은 JDK 21에서 실행해야 한다. gradlew는 JAVA_HOME, 없으면 PATH의 java를 쓴다.
    $current = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin\java.exe' } else { (Get-Command java -ErrorAction SilentlyContinue).Source }
    $major = Get-JavaMajor $current
    if ($major -eq 21) { Write-Ok "JDK 21 사용 ($current)"; return }

    $patterns = @(
        (Join-Path $env:USERPROFILE '.jdks\*21*'),
        'C:\Program Files\Java\jdk-21*',
        'C:\Program Files\Eclipse Adoptium\jdk-21*',
        'C:\Program Files\Microsoft\jdk-21*',
        'C:\Program Files\Zulu\zulu-21*',
        'C:\Program Files\Amazon Corretto\jdk21*'
    )
    foreach ($p in $patterns) {
        foreach ($dir in (Get-ChildItem -Path $p -Directory -ErrorAction SilentlyContinue)) {
            $exe = Join-Path $dir.FullName 'bin\java.exe'
            if ((Test-Path $exe) -and ((Get-JavaMajor $exe) -eq 21)) {
                $env:JAVA_HOME = $dir.FullName
                $env:Path = (Join-Path $dir.FullName 'bin') + ';' + $env:Path
                Write-Warn2 "현재 Java가 $(if ($major) { "JDK $major" } else { '없음' })이라 이번 실행에는 JDK 21을 사용합니다: $($dir.FullName)"
                return
            }
        }
    }
    throw "JDK 21을 찾지 못했습니다(현재: $(if ($major) { "JDK $major" } else { '없음' })). JDK 21을 설치하거나 JAVA_HOME을 JDK 21로 설정하세요."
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
    $where = if ($ShowWindows) { "'miworks: $label' 창" } else { Join-Path $LogDir "$label.log" }
    if (-not $ShowWindows) {
        $log = Join-Path $LogDir "$label.log"
        if (Test-Path $log) {
            Write-Warn2 "--- $label.log 마지막 30줄 ---"
            Get-Content $log -Tail 30 | ForEach-Object { Write-Host "    $_" }
        }
    }
    throw "$label 이(가) ${timeoutSec}초 안에 응답하지 않았습니다. 로그: $where"
}

function Start-App($name, $workDir, $command) {
    if ($ShowWindows) {
        # 새 PowerShell 창에서 실행. -NoExit로 오류가 나도 로그를 볼 수 있게 둔다.
        $script = "`$Host.UI.RawUI.WindowTitle = 'miworks: $name'; Set-Location -LiteralPath '$workDir'; $command"
        $p = Start-Process -FilePath 'powershell.exe' `
            -ArgumentList @('-NoExit', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', $script) `
            -PassThru
        Write-Ok "'$name' 창 실행 (PID $($p.Id))"
    } else {
        # 창 없이 실행하고 표준 출력·오류를 로그 파일로 보낸다.
        # cmd /c는 따옴표로 시작하는 명령의 첫·끝 따옴표를 벗기므로 전체를 한 번 더 감싼다.
        $log = Join-Path $LogDir "$name.log"
        $p = Start-Process -FilePath 'cmd.exe' `
            -ArgumentList @('/c', "`"$command > `"$log`" 2>&1`"") `
            -WorkingDirectory $workDir -WindowStyle Hidden -PassThru
        Write-Ok "'$name' 백그라운드 실행 (PID $($p.Id), 로그 .dev\logs\$name.log)"
    }
    Add-Content -Path $PidFile -Value "$($p.Id) $name"
}

# ---------------------------------------------------------------- 사전 점검
Write-Step '사전 점검'
Assert-Command 'docker' 'Docker Desktop 또는 Rancher Desktop을 설치하고 실행하세요.'
if (-not $NoBackend) { Use-Jdk21 }
if (-not $NoWeb) { Assert-Command 'npm' 'Node.js 20 이상을 설치하세요.' }
Invoke-Native { docker info *> $null }
if ($LASTEXITCODE -ne 0) { throw 'Docker 엔진이 실행 중이 아닙니다. Docker/Rancher Desktop을 먼저 켜세요.' }
Write-Ok 'Docker 실행 중'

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
$officeHealth = 'http://localhost:8080/api/health'
if ($NoBackend) {
    Write-Step '2/5 office-app 생략 (-NoBackend, IntelliJ에서 실행)'
} else {
    Write-Step '2/5 office-app (8080, Flyway 마이그레이션 실행)'
    if (Test-Url $officeHealth) {
        Write-Warn2 '이미 실행 중이라 건너뜁니다.'
    } else {
        Start-App 'office-app' $Root "`"$Gradlew`" --console=plain :office-app:bootRun"
        Wait-Url $officeHealth $AppTimeoutSec 'office-app'
    }
}

# ---------------------------------------------------------------- 3. homepage-app
$homeHealth = 'http://localhost:8081/api/health'
if ($NoBackend) {
    Write-Step '3/5 homepage-app 생략 (-NoBackend, IntelliJ에서 실행)'
} elseif ($NoHomepage) {
    Write-Step '3/5 homepage-app 생략 (-NoHomepage)'
} else {
    Write-Step '3/5 homepage-app (8081)'
    if (Test-Url $homeHealth) {
        Write-Warn2 '이미 실행 중이라 건너뜁니다.'
    } else {
        Start-App 'homepage-app' $Root "`"$Gradlew`" --console=plain :homepage-app:bootRun"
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
    if (Test-Url $w.Url) {
        Write-Warn2 '이미 실행 중이라 건너뜁니다.'
    } else {
        $dir = Join-Path $Root $w.Name
        if (-not (Test-Path (Join-Path $dir 'node_modules'))) {
            Write-Warn2 'node_modules 없음: npm install 실행'
            Push-Location $dir
            try {
                Invoke-Native { npm install }
                if ($LASTEXITCODE -ne 0) { throw "$($w.Name) npm install 실패" }
            } finally { Pop-Location }
        }
        Start-App $w.Name $dir 'npm run dev'
        Wait-Url $w.Url $AppTimeoutSec $w.Name
    }
    $i++
}
if ($NoWeb) { Write-Step '4~5/5 React 개발 서버 생략 (-NoWeb)' }

# ---------------------------------------------------------------- 요약
Write-Step '기동 완료'
if ($NoBackend) {
    Write-Host '    백엔드       : IntelliJ에서 실행 (Run 구성 office-app / homepage-app / backend)'
} else {
    Write-Host '    office-app   : http://localhost:8080/api/health'
    if (-not $NoHomepage) { Write-Host '    homepage-app : http://localhost:8081/api/health' }
}
if (-not $NoWeb) {
    Write-Host '    office-web   : http://localhost:5173'
    if (-not $NoHomepage) { Write-Host '    homepage-web : http://127.0.0.1:5500' }
}
if (-not $ShowWindows -and -not ($NoBackend -and $NoWeb)) { Write-Host "    로그         : $LogDir" }
Write-Host '    종료         : scripts\dev-down.cmd'

if ($Open -and -not $NoWeb) {
    Start-Process 'http://localhost:5173'
    if (-not $NoHomepage) { Start-Process 'http://127.0.0.1:5500' }
}

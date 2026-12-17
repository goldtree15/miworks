<#
.SYNOPSIS
  dev-up.ps1로 띄운 로컬 개발 환경을 종료한다.

.DESCRIPTION
  1) .dev/pids.txt에 기록된 백그라운드 프로세스·창을 하위 프로세스(Gradle, Java, Node)까지 함께 종료
  2) 8080, 8081, 5173, 5500 포트를 아직 점유한 프로세스 종료 (IDE 등에서 따로 띄운 것 포함)
  3) DB 컨테이너 중지 (docker compose down, 데이터 볼륨은 유지)

.EXAMPLE
  scripts\dev-down.cmd
  scripts\dev-down.cmd -KeepDb      # DB는 계속 띄워 둠
  scripts\dev-down.cmd -ResetDb     # DB 볼륨까지 삭제 (데이터 초기화)
#>
param(
    [switch]$KeepDb,
    [switch]$ResetDb
)

$ErrorActionPreference = 'Continue'
$Root = Split-Path -Parent $PSScriptRoot
$PidFile = Join-Path $Root '.dev\pids.txt'

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "    $msg" -ForegroundColor Green }

# ---------------------------------------------------------------- 1. 기록된 창
Write-Step 'dev-up으로 띄운 창 종료'
if (Test-Path $PidFile) {
    foreach ($line in Get-Content $PidFile) {
        $parts = $line -split ' ', 2
        $procId = [int]$parts[0]
        if (Get-Process -Id $procId -ErrorAction SilentlyContinue) {
            taskkill /T /F /PID $procId *> $null
            Write-Ok "$($parts[1]) 종료 (PID $procId)"
        }
    }
    Remove-Item $PidFile -Force
} else {
    Write-Ok '기록된 창 없음'
}

# ---------------------------------------------------------------- 2. 남은 포트
Write-Step '포트 8080, 8081, 5173, 5500 정리'
foreach ($port in 8080, 8081, 5173, 5500) {
    $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($procId in ($conns | Select-Object -ExpandProperty OwningProcess -Unique)) {
        if ($procId -and $procId -ne 0) {
            $name = (Get-Process -Id $procId -ErrorAction SilentlyContinue).ProcessName
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            Write-Ok "포트 $port 의 $name (PID $procId) 종료"
        }
    }
}

# ---------------------------------------------------------------- 3. DB
if ($KeepDb) {
    Write-Step 'DB 유지 (-KeepDb)'
} else {
    Write-Step $(if ($ResetDb) { 'DB 중지 및 볼륨 삭제 (-ResetDb)' } else { 'DB 중지 (데이터 유지)' })
    Push-Location (Join-Path $Root 'docker')
    try {
        if ($ResetDb) { docker compose down -v } else { docker compose down }
    } finally { Pop-Location }
}

Write-Step '종료 완료'

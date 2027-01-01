param([ValidateSet('start','stop','publish')][string]$Action='start')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$dir=Join-Path $root '.venv\live'
$state=Join-Path $dir 'session.json'
function Stop-SkillAITutor {
    if (Test-Path $state) {
        foreach ($item in (Get-Content $state -Raw | ConvertFrom-Json)) {
            $proc=Get-Process -Id $item.id -ErrorAction SilentlyContinue
            if ($proc -and $proc.StartTime.Ticks.ToString() -eq $item.ticks) {
                taskkill.exe /T /F /PID $proc.Id
            }
        }
        Remove-Item -LiteralPath $state
    }
    foreach ($file in @("$dir\invite.txt","$dir\token")) {
        if (Test-Path $file) { Remove-Item -LiteralPath $file }
    }
}
if ($Action -eq 'stop') { Stop-SkillAITutor; return }
if ($Action -eq 'start') {
    if (Test-Path $state) { throw 'Run tutor.ps1 stop before starting another session.' }
    ollama show qwen2.5:3b | Out-Null
    if ($LASTEXITCODE) { throw 'Start Ollama with qwen2.5:3b installed.' }
    $running=@()
    try {
        foreach ($name in 'api','tunnel') {
            if ($name -eq 'api') {
                $exe="$root\.venv\Scripts\python.exe"
                $options='-m uvicorn share_tutor:app --app-dir backend --host 127.0.0.1 --port 18743 --no-access-log'
            } else {
                $exe="$dir\cloudflared.exe"
                $options='tunnel --url http://127.0.0.1:18743 --protocol http2 --no-autoupdate'
            }
            $process=Start-Process -WorkingDirectory $root -WindowStyle Hidden -PassThru -FilePath $exe -ArgumentList $options -RedirectStandardError "$dir\$name.log"
            $running+=@{id=$process.Id;ticks=$process.StartTime.Ticks.ToString()}
            ConvertTo-Json -InputObject $running | Set-Content $state
            for ($i=0; $i -lt 60; $i++) {
                Start-Sleep 1
                if ($process.HasExited) { throw "Check $dir\$name.log" }
                if (Select-String -Path "$dir\$name.log" -Pattern 'Uvicorn running|Registered tunnel connection' -Quiet) { break }
            }
            if ($i -eq 60) { throw 'Tutor startup timed out.' }
        }
    } catch { Stop-SkillAITutor; throw }
}
$match=[regex]::Match((Get-Content "$dir\tunnel.log" -Raw),'https://([a-z0-9-]+)\.trycloudflare.com')
if (!$match.Success) { throw 'No active tunnel URL.' }
$pages=Join-Path $dir 'publish'
$remote=git -C $root remote get-url origin
if (!(Test-Path "$pages\.git")) { throw 'Missing GitHub Pages checkout.' }
@{host=$match.Groups[1].Value} | ConvertTo-Json -Compress | Set-Content "$pages\tutor.json" -Encoding ascii
git -C $pages add -- tutor.json
git -C $pages diff --cached --quiet -- tutor.json
if ($LASTEXITCODE -eq 1) {
    git -C $pages -c user.name=SkillAI -c user.email=seshassv11-spec@users.noreply.github.com commit -m "Update live tutor endpoint" -- tutor.json
    if ($LASTEXITCODE) { throw 'Could not update tutor endpoint.' }
}
git -C $pages push $remote HEAD:refs/heads/gh-pages
if ($LASTEXITCODE) { throw 'Could not publish tutor endpoint.' }
Write-Output 'SkillAI: https://seshassv11-spec.github.io/SkillAI/'

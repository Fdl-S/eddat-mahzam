param([switch]$VerifyOnly)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$address = 'http://127.0.0.1:3000/'
$guard = [Threading.Mutex]::new($false, 'Local\EddatMahzamDesktopLauncher')
$locked = $false

function Test-MahzamSite {
    try {
        $result = Invoke-WebRequest -Uri $address -UseBasicParsing -TimeoutSec 8
    } catch {
        return $false
    }

    if ($result.Content -notmatch 'mahzam-launcher' -or $result.Content -notmatch 'catalog-search') {
        throw 'في موقع ثاني شغّال على المنفذ 3000. سكّره وجرّب اختصار عدة محزم مرة ثانية.'
    }
    return $true
}

try {
    try { $locked = $guard.WaitOne(0) } catch [Threading.AbandonedMutexException] { $locked = $true }
    if (!$locked) { return }

    if (!(Test-MahzamSite)) {
        $listener = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() |
            Where-Object { $_.Port -eq 3000 -and $_.Address.IPAddressToString -in @('127.0.0.1', '0.0.0.0', '::') } |
            Select-Object -First 1

        $process = $null
        if (!$listener) {
            $node = (Get-Command node.exe).Source
            $next = Join-Path $project 'node_modules\next\dist\bin\next'
            if (!(Test-Path -LiteralPath $next -PathType Leaf)) {
                throw 'ملفات تشغيل الموقع ناقصة. ثبّت حزم المشروع قبل تشغيل الاختصار.'
            }

            $logFolder = Join-Path $project '.next'
            [IO.Directory]::CreateDirectory($logFolder) | Out-Null
            $stdout = Join-Path $logFolder 'desktop-launch.stdout.log'
            $stderr = Join-Path $logFolder 'desktop-launch.stderr.log'
            $process = Start-Process -FilePath $node -ArgumentList @('node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1', '--port', '3000') -WorkingDirectory $project -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru
        }

        $deadline = [DateTime]::UtcNow.AddSeconds(50)
        while (!(Test-MahzamSite)) {
            if (($process -and $process.HasExited) -or [DateTime]::UtcNow -ge $deadline) {
                if ($process) {
                    throw 'تعذّر تشغيل الموقع. تفاصيل التشغيل موجودة في ملف desktop-launch.stderr.log داخل مجلد .next في المشروع.'
                }
                throw 'الخادم على المنفذ 3000 ما ردّ. تأكد إنه شغّال وجرّب الاختصار مرة ثانية.'
            }
            Start-Sleep -Milliseconds 300
        }
    }

    if ($VerifyOnly) {
        Write-Output "READY $address"
    } else {
        Start-Process -FilePath $address
    }
} catch {
    if ($VerifyOnly) { throw }
    Add-Type -AssemblyName PresentationFramework
    [Windows.MessageBox]::Show($_.Exception.Message, 'عدة محزم') | Out-Null
} finally {
    if ($locked) { $guard.ReleaseMutex() }
    $guard.Dispose()
}

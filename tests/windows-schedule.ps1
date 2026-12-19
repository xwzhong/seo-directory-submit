# Exercise the task lifecycle on an ephemeral hosted runner with an empty ledger.
$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted' -or $env:RUNNER_OS -ne 'Windows') {
    throw 'Only run this check on a disposable GitHub-hosted Windows runner.'
}

$cli = (Resolve-Path 'skills/seo-directory-submit/scripts/cli.mjs').Path
$domain = "check-$([guid]::NewGuid().ToString('N')).example.org"
function Invoke-DirectorySchedule([string] $Action) {
    $result = node $cli schedule $domain $Action
    if ($LASTEXITCODE -ne 0) { throw "Schedule command failed ($Action)" }
    return $result | ConvertFrom-Json
}

if ((Invoke-DirectorySchedule status).registered) { throw 'Unexpected existing task' }
$name = (Invoke-DirectorySchedule enable).task
try {
    $task = Get-ScheduledTask -TaskName $name
    if (-not (Invoke-DirectorySchedule status).registered -or
        $task.Triggers.StartBoundary -notmatch 'T10:00:' -or
        $task.Actions.Execute.Trim('"') -ne (Get-Command node.exe).Source -or
        $task.Actions.Arguments -ne ('"{0}" due {1}' -f $cli, $domain)) {
        throw 'Expected a daily 10:00 read-only verification task'
    }
    $since = (Get-Date).AddSeconds(-2)
    Start-ScheduledTask -TaskName $name
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        $result = Get-ScheduledTaskInfo -TaskName $name
        if ($result.LastRunTime -ge $since -and (Get-ScheduledTask -TaskName $name).State -eq 'Ready') { break }
    }
    if ($result.LastRunTime -lt $since -or $result.LastTaskResult -ne 0) {
        throw "Read-only run did not finish successfully ($($result.LastTaskResult))"
    }
    $null = Invoke-DirectorySchedule pause
    if ((Get-ScheduledTask -TaskName $name).State -ne 'Disabled') { throw 'Pause failed' }
    $null = Invoke-DirectorySchedule enable
    if ((Get-ScheduledTask -TaskName $name).State -ne 'Ready') { throw 'Resume failed' }
} finally {
    $null = Invoke-DirectorySchedule remove
}
if ((Invoke-DirectorySchedule status).registered) { throw 'Removal failed' }
Write-Output 'Verified enable, status, read-only run, pause, resume and removal.'

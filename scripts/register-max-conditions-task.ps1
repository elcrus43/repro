# Регистрирует ежедневную задачу в Планировщике заданий Windows (09:00)
# для автоматического обновления условий застройщиков и прайс-листов из чатов МАКС.

$TaskName = "ReaCRM_Max_Conditions_Sync"
$ProjectDir = "D:\CODING\realtor-match"
$PythonExe = (Get-Command python -ErrorAction Stop).Source

$Action = New-ScheduledTaskAction `
    -Execute $PythonExe `
    -Argument "scripts/sync-max-developer-conditions.py" `
    -WorkingDirectory $ProjectDir

$Trigger = New-ScheduledTaskTrigger -Daily -At 09:00
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

Register-ScheduledTask `
    -TaskName $TaskName `
    -Action $Action `
    -Trigger $Trigger `
    -Settings $Settings `
    -Description "Ежедневное обновление условий застройщиков и прайсов текущего месяца из МАКС для REA CRM" `
    -Force

Write-Host "Задача '$TaskName' успешно зарегистрирована (ежедневно в 09:00)."

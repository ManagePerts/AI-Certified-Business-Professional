# Send a sample message to the n8n webhook (Session 04 demo)
# Usage (PowerShell, inside the demo folder):
#   .\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -File samples\sample_complaint.json
#   .\send_message.ps1 -Url "http://localhost:5678/webhook/triage" -Message "الطلبية متأخرة أسبوع!" -Name "Omar"
# If Windows blocks the script: run once
#   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
param(
  [Parameter(Mandatory = $true)][string]$Url,
  [string]$File,
  [string]$Message,
  [string]$Name = "Live demo",
  [string]$Channel = "classroom"
)

if ($File) {
  $json = Get-Content -Raw -Encoding UTF8 -Path $File
} elseif ($Message) {
  $json = @{ name = $Name; channel = $Channel; message = $Message } | ConvertTo-Json -Compress
} else {
  Write-Host "Give -File <sample.json> or -Message <text>" -ForegroundColor Yellow
  exit 1
}

# Send as UTF-8 bytes so Arabic text arrives correctly (Windows PowerShell 5.1 does not do this by default)
$bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
try {
  $response = Invoke-RestMethod -Method Post -Uri $Url -Body $bytes -ContentType "application/json; charset=utf-8"
  Write-Host "n8n answered:" -ForegroundColor Green
  $response | ConvertTo-Json -Depth 5
} catch {
  Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails.Message) { Write-Host $_.ErrorDetails.Message }
  Write-Host "Tip: test URL (/webhook-test/) works only right after you click 'Execute workflow'. Production URL (/webhook/) needs the workflow published." -ForegroundColor Yellow
}

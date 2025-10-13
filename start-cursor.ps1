# PowerShell脚本：加载.env变量并启动Cursor
# 使用方法: .\start-cursor.ps1

$envFile = ".\.env"

if (Test-Path $envFile) {
    Write-Host "正在加载环境变量..." -ForegroundColor Green
    
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]*?)\s*=\s*(.+?)\s*$') {
            $name = $matches[1]
            $value = $matches[2]
            [System.Environment]::SetEnvironmentVariable($name, $value, "Process")
            Write-Host "  设置: $name" -ForegroundColor Gray
        }
    }
    
    Write-Host "环境变量加载完成！" -ForegroundColor Green
    Write-Host "启动Cursor..." -ForegroundColor Cyan
    
    # 启动Cursor（根据你的安装路径调整）
    & "C:\Users\$env:USERNAME\AppData\Local\Programs\cursor\Cursor.exe"
} else {
    Write-Host "错误: 未找到.env文件" -ForegroundColor Red
    Write-Host "请复制.env.example为.env并填写配置" -ForegroundColor Yellow
}




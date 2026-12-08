param([int]$Id)
$w = Add-Type -PassThru -Name W -Namespace G -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);'
$w::ShowWindow((Get-Process -Id $Id).MainWindowHandle, 6) | Out-Null

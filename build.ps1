# Bütün modülleri tek HTML dosyasına gömer. Three.js yine CDN'den gelir;
# vendor\three.min.js varsa o da gömülür ve dosya internetsiz çalışır.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$utf8 = New-Object Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText("$root\index.html")
$css = [IO.File]::ReadAllText("$root\css\style.css")
$html = $html.Replace('<link rel="stylesheet" href="css/style.css">', "<style>`n$css</style>")
$vendor = "$root\vendor\three.min.js"
if (Test-Path $vendor) { $html = $html.Replace('<script src="src/config.js"></script>', "<script>`n" + [IO.File]::ReadAllText($vendor) + "</script>`n<script src=`"src/config.js`"></script>") }
foreach ($m in [regex]::Matches($html, '<script src="(src/[^"]+)"></script>')) {
  $code = [IO.File]::ReadAllText("$root\" + $m.Groups[1].Value.Replace('/', '\'))
  $html = $html.Replace($m.Value, "<script>`n// $($m.Groups[1].Value)`n$code</script>")
}
New-Item -ItemType Directory -Force "$root\dist" | Out-Null
[IO.File]::WriteAllText("$root\dist\cifte-muhur.html", $html, $utf8)
"dist\cifte-muhur.html: {0:N0} KB" -f ((Get-Item "$root\dist\cifte-muhur.html").Length / 1KB)

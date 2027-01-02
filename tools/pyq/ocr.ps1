param([string]$Dir,[string]$Match,[string]$Out)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Storage.StorageFile,Windows.Foundation,ContentType=WindowsRuntime]
$asTask=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Wait-Op($op,$type){$t=$asTask.MakeGenericMethod($type).Invoke($null,@($op));$t.Wait(-1)|Out-Null;$t.Result}
$eng=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
foreach($f in Get-ChildItem $Dir -Filter "$Match*.png"|Sort-Object Name){
 $o=Join-Path $Out ($f.BaseName+'.json'); if(Test-Path $o){continue}
 $sf=Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
 $st=Wait-Op ($sf.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
 $dec=Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($st)) ([Windows.Graphics.Imaging.BitmapDecoder])
 $bmp=Wait-Op ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
 $r=Wait-Op ($eng.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
 $ls=@(foreach($l in $r.Lines){$x=1e9;$y=1e9;$x2=0;$y2=0;foreach($w in $l.Words){$b=$w.BoundingRect;if($b.X -lt $x){$x=$b.X};if($b.Y -lt $y){$y=$b.Y};if($b.X+$b.Width -gt $x2){$x2=$b.X+$b.Width};if($b.Y+$b.Height -gt $y2){$y2=$b.Y+$b.Height}};[pscustomobject]@{t=$l.Text;x=[math]::Round($x/2.5,1);y=[math]::Round($y/2.5,1);w=[math]::Round(($x2-$x)/2.5,1);h=[math]::Round(($y2-$y)/2.5,1)}})
 [IO.File]::WriteAllText($o,(ConvertTo-Json -InputObject $ls -Compress -Depth 3),(New-Object Text.UTF8Encoding $false)); $st.Dispose()
}

# ROTAPARK performans raporu

MapLibre 6.19.0, yazılımsal GPU kullanan başsız Chromium’da 400×300 viewport’ta sentetik rota çizdi. Tek ölçümde harita oluşturma ile ilk idle ve çizilen GeoJSON özelliği sorgusu arasındaki süre 691 ms. Bu ölçüm yalnız yerel modül ve worker çalışmasını gösterir. Chromium Android kabuk fixture’ında ağ ve konum reddedildiğinde menü etkileşimi ilk açılışta 1.317 ms, yeniden yüklemede 344 ms içinde tamamlandı. Bu süreler otomasyon ve tıklamayı da içerir. Android WebView açılışı, FPS ve sürüş belleği açık.

EV önbelleği 5 dakika ve en fazla 20 bölge, sorgu sonucu en fazla 250 istasyon. Ses önbelleği en fazla 20 dosya ve dosya başına 512 KiB. Ses blob URL’leri bitişte veya iptalde bırakılır. Navigasyon sonu renderer, işaretçi ve bekleyen çizim işlerini temizler. Android’de soğuk/ılık açılış kazancı ölçülmedi.

Cihaz ölçümü için aynı sürümde düşük ve orta segment Android’de 10’ar temiz/ılık açılışın p50/p95 değerlerini, 30 dakikalık sürüşün kare süresi dağılımını ve iki sürüşten sonra süreç belleğini kaydet. 60 FPS hedefi 16,7 ms kare bütçesiyle değerlendirilir. Harita ve kullanıcı arayüzünün ilk kullanılabilir anı ile ilk başarılı ağ verisi ayrı ölçülür. Çevrimdışı açılış ve arka plandan dönüş ayrı senaryolardır.

## İkinci aşama

15 saniyelik rota bütçesi yanıt gövdesini de kapsıyor, kapanış bekleyen trafiği iptal ediyor. Başarılı tile olmadan ikinci renderer görünür olmuyor ve 5 saniyede bırakılıyor. Bu değişikliklerin FPS ve uzun sürüş etkisi fiziksel cihazda ölçülmeyi bekliyor.

## Üçüncü aşama

Ağsız Chromium/SwiftShader vektör probunda oluşturma ile ilk idle arası 562 ms ve 172 ms ölçüldü. İki koşu aynı süreçte ve 400×300 viewport’ta yapıldı. Her koşu sonunda canvas sayısı sıfır. Android FPS veya sürüş ETA ölçümü yapılmadı.

Sentez isteği sınırı 6 sn. Medyanın başlaması için ek sınır 2,5 sn. Aynı etkin anons tekrarı yeni istek oluşturmaz. Topluluk ekranı aynı yüklemede en çok 3×150 kayıt okur. Yeni yükleme tamamlandığında önceki sonuç arayüze yazamaz.

## Dördüncü aşama

Rota GeoJSON aktarımı durgunlukta ve geçici GPS kaybında bastırılıyor. 5 m eşiği, rota veya renderer değiştiğinde uygulanmaz. Kamera örneklemesi yüksek yenileme hızında 16 ms varsayımına bağlı olmaktan çıkarıldı. Yerel vektör probunda 435 ms ve 123 ms ölçüldü, bu tek koşudaki masaüstü değerleridir. Fiziksel FPS ve uzun süreli bellek açık.

## Nihai kaynak onarımı

ETA sorgusu onaylı hedef için 28 günlük indeksli geçmişi kullanır ve eşleşen saat ile hafta içi/sonu türünde gün başına bir örnek seçer. Alternatif araması yaklaşık 45 saniye aralıklı, istek başına 8 saniye sınırlı, rota sonlandığında iptal edilir. Fiziksel sürüş performansı açık.

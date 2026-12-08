# ROTAPARK fiziksel cihaz kabulü

Test için yetkili STAGING ortamı ve sentetik test hesapları kullan. Android OS, WebView, cihaz, uygulama commit’i, bağlantı, tarih ve gözlenen sonucu her testte kaydet. Telefon ve tablet, en az bir düşük/orta segment Android cihaz kullanan testleri ayır. Ekran görüntüsü ve loglarda token, hesap kimliği ve tam koordinat kaydetme.

| Senaryo | Beklenen sonuç |
| --- | --- |
| Temiz kurulum ve ilk açılış | Yerel arayüz açılır. Access, tanıtım ekranı, siyah/beyaz ekran, sonsuz yükleme görülmez. Orijinal logo ve İstanbul silüeti görünür. |
| İkinci açılış ve süreç yeniden başlatma | Aynı yerel arayüz açılır. Açık/kapalı konum izni ve oturum durumu doğru okunur. Önceki sürüş devam etmez. |
| E-posta OTP | Doğru kodla tek seferde oturum. Yanlış veya süresi dolmuş kod Türkçe hata verir. Teslim süresi ölçülür. |
| Google ve Apple | PKCE uygulamaya döner. Geçersiz ve tekrar edilen callback reddedilir. Oturum yeniden açılışta korunur ve çıkıştan sonra temizlenir. |
| Engelli hesap ve profil | Engelli hesapta Türkçe mesaj, erişim kapalı. Profil ve doğrulama rozeti doğru hesaba aittir. Hesap değiştirilince eski veriler görünmez. |
| GPS izinleri ve kayıp | Reddedilen izin haritayı kilitlemez. Yaklaşık, hassas, eski ve kesilen fix durumları ayırt edilir. Güvenilir konumla takip toparlanır. |
| Otopark yükleme | İstanbul, İzmir ve Ankara’da doğrulanmış kaynaklar ve boş/hata/kısmi durumları doğru ayrılır. Bilinmeyen fiyat ve doluluk kaynaklı gösterilir. |
| EV şarj | Katman açılıp kapanır. Birincil servis yavaşsa ikincil denenir. Pin, operatör, bağlantı tipi ve rota butonu çalışır. Canlı müsaitlik bilinmiyorsa belirtilir. |
| İlk navigasyon | Adres ve otopark girişi hedefi doğru. GPS, kamera, ok ve ses başlar. B tasarımı, yol ve öndeki görüş alanı kullanılabilir. |
| İkinci navigasyon | İlk sürüş durdurulur, başka hedefe geçilir. İlk sürüşün konumu, kamera ve sesi ikinci sürüşü değiştirmez. |
| Yön oku, kamera ve sapma | Durgunlukta titreme ve ters dönüş görülmez. Normal sapmada bir geçerli yeniden hesaplama ve doğru yeni manevra gelir. |
| Türkçe ses | Sağa/sola/düz ve sokak adları anlaşılır. Komut zamanında duyulur, üst üste binmez. Sapma ve bitirme eski sesi iptal eder. Azure kapandığında uygun Türkçe cihaz sesi denenir. |
| Bildirim | İzin ve tercihler çalışır. Uygun 1 km alıcıya tek bildirim gelir. Uzak alıcı ve gönderen dışarıda kalır. Zil tek ve diğer kontrollere engel olmaz. |
| Yönetici ve moderatör | Her rol yalnız izinli ekran/işlemi görür. Kurucu değişmez. Engelli veya yetkisi iptal edilen sentetik hesapta yazma reddedilir. |
| Favori ve Park Yerim | Favori ekle/kaldır; yeniden açılış sonrası kalıcı kimlik; park kaydet ve dönüş rotası. Diğer hesapta konum ve favoriler görünmez. |
| Topluluk ve Buradan çıkıyorum | Yer var/yok doğru işareti günceller. Kendi raporu silinir, başkasınınki silinemez. 15 dk ve bildirim süresi kontrol edilir. |
| Uzun sürüş | En az 30 dk GPS, kamera, bellek ve kare süresi ölçülür. İlk ve ikinci sürüş sonunda konum, ses ve rota işi kalmaz. |
| İnternet kesintisi | Veri yoksa hata görünür. Eski veri güncel gibi sunulmaz. Geri geldiğinde kontrollü yeniden deneme yapılır. |
| Arka plan ve dönüş | 1 dk ve 10 dk sonrası doğru ekran, geçerli konum ve uygun ses davranışı. Eski rota veya yinelenen GPS/işlem yok. |
| Telefon/tablet ve erişilebilirlik | Menü, filtre, bildirim ve kart kontrolleri çakışmaz. Durum çubuğu, ekran kesiti, ekran okuyucu ve yatay/dikey konum kullanılabilir. |

İkinci aşama ek kabulü. Aynı telefonda A hesabında park yeri ve favori kaydet, B ve misafirle iki kaydın görünmediğini doğrula, A’ya dönünce ikisi de geri gelmeli. Devam eden park konumu GPS isteği hesap değiştirilince yeni hesaba kaydetmemeli. Aktif rota hesap değişince kapanmalı.

Android 16 cihazda soğuk başlangıç, ekran kesiti, sistem çubuğu ve konum iznini tekrar ölç. Zayıf bağlantıda Maps raster görüntüsü hazır olmazsa Leaflet rota görünümü kapanmamalı. Gerçek Azure sesinde ondalık mesafeleri ve rota değişiminde eski anonsun durmasını dinle.

## Üçüncü aşama ek senaryoları

| Senaryo | Beklenen sonuç ve ölçüm |
| --- | --- |
| Birbirine yakın veya kesişen rota parçaları | Düzgün GPS yürüyüşü veya sürüşünde ok doğru yönde kalır. Durağan, zayıf sinyal ve kısa ters yön ölçümünde kamera sıçraması değerlendirilir. |
| İki navigasyon oturumu | Başlat → iptal → yeniden başlat. İptal sonrası eski istek sesi, rota sonucu veya harita canvas’ı geri gelmez. |
| Azure Türkçe ses | Bitmiş, gecikmiş ve hata dönmüş çağrıyı ayrı dene. En az 10 komutta soğuk/ılık başlangıç süreleri, Türkçe sokak adı, “1,5 km” ve “200 metre sonra” telaffuzu kaydedilir. Başlamayan medya 2,5 sn sınırında bir kez yedek sese geçer. |
| Destek süresi ve topluluk | Süresi dolmuş geçerli takip tokenı eski içeriği açmaz. Aynı itiraz iki kez kabul edilmez. İçerik sayfalanır ve test hesabının altıncı aynı saat isteği 429 alır. |

## Dördüncü aşama

Sabit konumda ve kısa GPS kesintisinde rota çizgisi geri açılmamalı. Yeniden rota ve ikinci sürüşte yeni çizgi gecikmeden görünmeli. Türkçe komut ölçüm listesine “1,5 kilometre” ve “80 metre” eklendi. 60 Hz ve yüksek yenileme hızında kamera çizgisi ve kadans ayrı kaydedilmeli.

## Nihai kaynak onarımı

Onaylı işletme hedefinde üç uygun geçmiş gün varsa varış tahmini gösterilmeli. Canlı hedef taze veriyle dolu, yakındaki başka işletme taze veriyle müsait ve açık olduğunda B ekranında alternatif butonu çıkmalı. Butona basılmadan hedef değişmemeli. Navigasyon durunca öneri temizlenmeli. Bildirim Merkezi’nde destek rotasyonunu ve süresi bitmiş kaydın görünümünü doğrula.

## Özel STAGING Mapbox cihaz hazırlığı

Referans `9712a98d45b88b9e595e6241416fc2c86b97f510`, Maps 11.35.2 ve Navigation 3.35.2 NDK 27. Native eklenti yalnız açıkça seçilen `ROTAPARK_PRIVATE_STAGING=1` Android test profilinde kaydedilir. Profil yerel Capacitor varlıklarını, uzak başlangıç URL’sinin yokluğunu ve STAGING API adresini doğrular. Normal Android hazırlığı mevcut PKCE köprüsünü ve MapLibre’yi kullanır. CI emülatörü için sentetik rota ayrı eklenir. Fiziksel cihaz oturumunda bu fixture kullanılmaz.

Yetkili cihaz testinde temiz başlangıç ve yeniden açılışta orijinal logo, B panelleri ve yerel haritayı kontrol et. Ayrı STAGING test hesabıyla OTP ve PKCE dönüşünü tamamla. Konum izni reddi, izin verilmesi ve GPS kaybını ayrı dene. Bir gerçek otopark sorgusunu tamamla. İlk rotada yön oku, kamera, sapma ve Türkçe sesi doğrula. Durdurup ikinci rota başlat. Native geçiş başarısız olduğunda web haritası görünür kalmalı. Native oturum kapandığında MapLibre geri gelmeli ve önceki oturum arka planda çalışmamalı.

Test cihazı yetkili Android debug oturumundayken ölçüm kaydı `adb logcat -v threadtime -s RotaparkDevice:I RotaparkNativeDrive:I` ile alınır. Cihaz modeli, Android sürümü, ekran yenileme hızı ve her senaryonun başlangıç/bitiş saati yanında tutulur. Kayıt konum, rota metni, hesap kimliği veya token içermez.

| Ölçüm | Kayıt ve değerlendirme |
| --- | --- |
| FPS ve kare süresi | Hareketli sürüşte 5 saniyelik pencerelerde Android pencere FPS, kare P50/P95 ve kaçan callback sayısını kaydet. 60 Hz cihazda 16,7 ms kare hedefini ve 60 FPS hedefini kullan. Durağan pencereyi ayrı değerlendir. |
| GPS | İşletim sistemi doğruluk tahminini metre olarak kaydet. Açık alan, yüksek bina ve kısa sinyal kesintisini ayrı işaretle. |
| Yön oku ve kamera | Hareketli GPS’ten gelen yön ile ok için istenen yönün farkı ve native kamera yönü ile hedef yönün farkı derece olarak kaydedilir. Okun görsel konumu ve kamera akıcılığı sürüşte ayrıca gözlenir. |
| Bellek | PSS KiB değerini en az 30 dakikalık sürüşte, ilk durdurmada ve ikinci oturumda karşılaştır. |
| Türkçe ses | Komut alma ile Azure medyanın başlama bildirimi veya cihaz sentezinin başlangıç olayı arasındaki gecikmeyi kaydet. Soğuk ve önbellekli komutları ayrı dinle. Bu süre fiziksel hoparlör gecikmesini içermez. |

Bu aşamada dağıtım paketi üretilmedi. Fiziksel cihaz ve gerçek OTP teslimatı kabulü açık.

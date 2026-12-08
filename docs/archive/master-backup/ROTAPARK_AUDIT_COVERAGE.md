# ROTAPARK denetim kapsamı

Başlangıç commit’i `09d25d3e958611f2ad624bed80762aeba1a4b3b3`. Git ağacındaki 193 dosyanın tamamının yolu, blob SHA’sı ve boyutu kaydedildi. Bunların 45 tanesinde ilgili kod, sözleşme, varlık veya test kanıtı hedefli incelendi. Hedefli inceleme, dosyanın her satırının denetlendiği anlamına gelmez. İkinci aşama kalan 148 dosyaya dosya bazında yapı ve sözleşme kontrolleri ekledi. Bunların 16’sında ayrıca hedefli akış incelendi. Tüm dosyaların satır satır davranış denetimi açık. Matris her dosya için yapılan kontrolü belirtir. Başlangıç yollarında ayrıca 76 JavaScript, 17 Python ve 12 JSON/manifest yapı kontrolü geçti. Otomatik testlerin kapsadığı davranışlar [test raporunda](ROTAPARK_TEST_RESULTS.md) ayrıca belirtilir.

| Yol | Başlangıç blob SHA | Bayt | Kapsam |
| --- | --- | ---: | --- |
| `.github/workflows/android-build.yml` | `5674b6ec888a0a09362441fc7bba4c327264bfc7` | 1337 | Hedefli kaynak/varlık incelemesi · A22/A23 |
| `.github/workflows/android-debug.yml` | `b1a1ef4a915a16f9c115e35bcccad287977917eb` | 1357 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici pull_request, workflow_dispatch · Hedefli inceleme: Android sync çağrısı ve APK tetikleme sınırı |
| `.github/workflows/android-master-checks.yml` | `15f002fddd5f9cc156d0daf21686c9a77979d95d` | 496 | Hedefli kaynak/varlık incelemesi · A23 |
| `.github/workflows/ispark-snapshot.yml` | `5f47addd1feb18f10146deccf9f9ecbd72b44de0` | 590 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici schedule, workflow_dispatch · Hedefli inceleme: zamanlanmış işin tetikleme kapsamı |
| `.github/workflows/js-syntax.yml` | `a94ffd6221623135e71254e2c63aca44d65b317e` | 455 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici push, pull_request |
| `.github/workflows/mobile-bundle.yml` | `74baa8a25157068ef27a22222e726c534fadd52f` | 1040 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici push, pull_request, workflow_dispatch |
| `.github/workflows/nearby-push-checks.yml` | `c3c4c9aa15a5ec6b363375cd119757854f33dafa` | 938 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici pull_request, workflow_dispatch |
| `.github/workflows/parking-api-tests.yml` | `8197021daf46749786c173cf1002b4f383322723` | 896 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici push, pull_request, workflow_dispatch |
| `.github/workflows/refresh-izelman.yml` | `4df355e97ca43589c14a87e54c6ee4eda684af13` | 887 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici workflow_dispatch, schedule · Hedefli inceleme: tarife güncelleme tetikleri |
| `.github/workflows/refresh-parking.yml` | `c9eaa5cc69525f4c6876909fb5f8a6985c74a400` | 17251 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici workflow_dispatch, push, schedule · Hedefli inceleme: veri yenileme ve artefakt işleri |
| `.github/workflows/rotapark-android-apk.yml` | `9e1fd898fdd83a3a6a078cf8e4549f63ba04f161` | 1667 | Hedefli kaynak/varlık incelemesi · A23/A27 |
| `.github/workflows/rotapark-smoke.yml` | `520bc770ea551ecdb702e39e062116c3539ee20f` | 390 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici push, pull_request, workflow_dispatch |
| `.github/workflows/smoke-tests.yml` | `9fccc8e3efe07e960ec4edc4d5846c3556d64f12` | 1193 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici pull_request, push, workflow_dispatch |
| `.github/workflows/test-parking-entrances.yml` | `30371e7c3d862b7097f648d6bac4429b46f327c6` | 643 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici push, pull_request, workflow_dispatch |
| `.github/workflows/validate-approved-entrances.yml` | `8a4df411e15e7c1c497db1171c770d1344f9f858` | 1561 | Aşama 2 yapı ve sözleşme kontrolü · 1 iş, tetikleyici push, pull_request, workflow_dispatch |
| `.gitignore` | `5c9e057261f57a04a651614c0b252f60da9860f1` | 43 | Aşama 2 yapı ve sözleşme kontrolü · 5 satır; metin ve bölüm yapısı |
| `CLOUDFLARE_D1_SETUP.md` | `bf0e0f370aa4a3a0e1128e015d505d5878f72f91` | 1419 | Aşama 2 yapı ve sözleşme kontrolü · 10 satır; metin ve bölüm yapısı |
| `README.md` | `e1aed394f59352f5c462e69c15f76dea948d617e` | 164 | Aşama 2 yapı ve sözleşme kontrolü · 5 satır; metin ve bölüm yapısı |
| `ROTAPARK_MASTER_CHECKLIST.md` | `fea9a2154ca9a4001c79adf149ef156d75146ee3` | 13194 | Hedefli kaynak/varlık incelemesi · A26/A28 |
| `TECHNICAL_AUDIT.md` | `1237bd62d773ff9cfb8ef5a263445a4f704dca8b` | 4030 | Aşama 2 yapı ve sözleşme kontrolü · 48 satır; metin ve bölüm yapısı |
| `account/index.html` | `20f6f9459a09ba5b5951816429cd0251bce40d94` | 27959 | Hedefli kaynak/varlık incelemesi · A02/A25 |
| `admin/index.html` | `944428688d6f73927a31af75fba3ad6bbe359efc` | 32210 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 48 DOM kimliği |
| `admin/members/index.html` | `64da53c513ed52832f9af74c7ea90f8c7c526d20` | 8160 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 12 DOM kimliği |
| `admin/roles/index.html` | `77267ae7f29791c77fd0c777a456426d4839b413` | 10600 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 18 DOM kimliği |
| `admin/support-archive/index.html` | `125bdc2ce84b8618796d0b12942a347901110009` | 5334 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 7 DOM kimliği |
| `apple-touch-icon.jpg` | `b4756ed1cb5616a665723ef746e463cc7bc184ee` | 2971 | Aşama 2 yapı ve sözleşme kontrolü · JPEG, 128×128 |
| `capacitor.config.json` | `8609ba96a4e89e997fa57c77068b1ebdfdf17442` | 243 | Hedefli kaynak/varlık incelemesi · A01/A24 |
| `data/entrance-approvals-reviewed.csv` | `334131e12306faefe465fa0d15b4e604a7484f52` | 397 | Aşama 2 yapı ve sözleşme kontrolü · 0 CSV veri satırı, başlık Parking name, Parking OSM URL, Parking OSM identity, Parking centroid latitude, Parking centroid longitude, Entrance OSM URL (manual), Entrance latitude (manual), Entrance longitude (manual), Connected vehicle road OSM URL (manual), Road access checked (YES/NO), Entrance versus exit checked (YES/NO), Evidence source URL (manual), Reviewer notes, Review decision (PENDING/APPROVED/REJECTED), Entrance verified |
| `data/izelman-tariffs.json` | `1b430e93544e0034271bdf8511cfb502ddfd8388` | 4739 | Aşama 2 yapı ve sözleşme kontrolü · rows alanında 32 kayıt ve JSON yapısı |
| `data/parking-anpark.json` | `90d1345fe0ec6b42818abb59ada7d86ed6240b87` | 5847 | Aşama 2 yapı ve sözleşme kontrolü · points alanında 23 kayıt ve JSON yapısı, 23/23 geçerli sayı koordinatı |
| `data/parking-entrances-approved.json` | `f1a9a6eb255fd96f1224ee7430a867e2fdb69751` | 35 | Aşama 2 yapı ve sözleşme kontrolü · JSON anahtarları schemaVersion, entrances |
| `data/parking-ispark.json` | `4ddd35696882cf06b48ee4ec675e29bd0bfd0baa` | 64406 | Aşama 2 yapı ve sözleşme kontrolü · points alanında 234 kayıt ve JSON yapısı, 234/234 geçerli sayı koordinatı |
| `data/parking-izelman.json` | `9b7affc9ac78f0ef72f9852b92ed3e883b5a28ae` | 23905 | Aşama 2 yapı ve sözleşme kontrolü · points alanında 82 kayıt ve JSON yapısı, 82/82 geçerli sayı koordinatı |
| `data/parking-turkiye.json` | `8a214a16a9159283b3f2e562a4f1c7627270b201` | 5111045 | Aşama 2 yapı ve sözleşme kontrolü · points alanında 25053 kayıt ve JSON yapısı, 25053/25053 geçerli sayı koordinatı |
| `data/parking.json` | `eb0f1e054d623fce9782af53a5593c99a5898499` | 1275405 | Aşama 2 yapı ve sözleşme kontrolü · points alanında 6441 kayıt ve JSON yapısı, 6441/6441 geçerli sayı koordinatı |
| `diagnostics.html` | `b4e97c94c5bf8e232c67638b614bdb7dd4db03d4` | 4283 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 3 DOM kimliği |
| `docs/entrance-source-audit-2026-11-08.md` | `339c614c443ea8e65acf50fff9c45dc222eb3453` | 2340 | Aşama 2 yapı ve sözleşme kontrolü · 16 satır; metin ve bölüm yapısı |
| `docs/kulturpark-vehicle-gate-audit-2026-11-08.md` | `660c927c0e2ce4c36c262745008365a7007e21b2` | 3528 | Aşama 2 yapı ve sözleşme kontrolü · 44 satır; metin ve bölüm yapısı |
| `docs/mobile-build.md` | `57e606f4a6b6e0377e0e3d9454ba24115a53a844` | 3969 | Aşama 2 yapı ve sözleşme kontrolü · 47 satır; metin ve bölüm yapısı |
| `docs/mobile-store-release-plan.md` | `3f32f3ba7e157a648b6177cc70f826f41b866b71` | 2254 | Aşama 2 yapı ve sözleşme kontrolü · 26 satır; metin ve bölüm yapısı |
| `docs/nearby-push-queue.md` | `e6f0c546e7cfb8e3007094fa13392693cc00b386` | 2559 | Aşama 2 yapı ve sözleşme kontrolü · 29 satır; metin ve bölüm yapısı |
| `docs/staging-admin-permission-hardening.md` | `b92fd21a27d8f9092dc136702107fcd77be638f5` | 2735 | Aşama 2 yapı ve sözleşme kontrolü · 32 satır; metin ve bölüm yapısı |
| `docs/staging-staff-operator-test.md` | `91df05cdbbf1ca98c4c1346b9364a22f64811611` | 5556 | Aşama 2 yapı ve sözleşme kontrolü · 41 satır; metin ve bölüm yapısı |
| `docs/staging-staff-release-gate.md` | `542142ef35eea79e1d65c531b9e26d8cd638b4be` | 2194 | Aşama 2 yapı ve sözleşme kontrolü · 27 satır; metin ve bölüm yapısı |
| `ev-charging.js` | `aa11d7f3d6d4792c1dc060be9d608d3520ab2aee` | 3902 | Hedefli kaynak/varlık incelemesi · A07 |
| `functions/_lib/flash-message.mjs` | `d8944ec7e9389dca76f3c9ba1d772dfb2e8138cf` | 1749 | Aşama 2 yapı ve sözleşme kontrolü · key, historyPrefix, archive, json, publishFlashMessage sözleşmeleri ve JS sözdizimi |
| `functions/_lib/staff-permissions.mjs` | `9115028e390172e1fd6dda6dc58bcb24f8d1082d` | 2682 | Aşama 2 yapı ve sözleşme kontrolü · checkStaffPermission sözleşmeleri ve JS sözdizimi · Hedefli inceleme: Cloudflare permission sözleşmesi ve SHIELD uyumluluk sınırı |
| `functions/admin/api/blocked-support.js` | `b72b86e4289d8de37277d66f7d488beb09557946` | 4225 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPost sözleşmeleri ve JS sözdizimi |
| `functions/admin/api/contact-support.js` | `f89ce90a800109084240a59f618f99eca3fc6fc7` | 4125 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPost sözleşmeleri ve JS sözdizimi |
| `functions/admin/api/flash-message.js` | `77192871c554883e067f9afdcd54dcd561125adb` | 3897 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPost, onRequestDelete sözleşmeleri ve JS sözdizimi |
| `functions/admin/api/parking-accuracy-reports.js` | `58a010fd02248978f4dc262f5a16d53ecc4f7c86` | 209 | Aşama 2 yapı ve sözleşme kontrolü · 2 satır ve JS sözdizimi |
| `functions/admin/api/reports.js` | `12487b738c8120676852b92e1b50efbf0ee89ce1` | 5220 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestDelete sözleşmeleri ve JS sözdizimi |
| `functions/admin/api/users.js` | `17bca2d5349184993b3ab5b78351641d1e7c5e32` | 4832 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPost sözleşmeleri ve JS sözdizimi |
| `functions/api/_middleware.js` | `dab097ff16aecdd3b8435c7d782222540a74e141` | 3350 | Hedefli kaynak/varlık incelemesi · A01/A08/A10 |
| `functions/api/admin/applications.js` | `f27dbc3d774b92abec221092c70935d30285c9f3` | 3477 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPatch, onRequestDelete sözleşmeleri ve JS sözdizimi |
| `functions/api/admin/issue-access.js` | `9fa24ecf4374b04ed7836290b3e225d3cd1440b7` | 1356 | Hedefli kaynak/varlık incelemesi · A11 |
| `functions/api/admin/parking-accuracy-reports.js` | `f5b6cdc60e5cf4634d5da4a522748f89bb70c5d4` | 7180 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPatch, onRequestDelete, onRequestPut sözleşmeleri ve JS sözdizimi |
| `functions/api/auth-config.js` | `e492f807b0c8ab696576366e7506f75b32ec6771` | 727 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/blocked-support.js` | `eaabbfd72bdee345ac336bafe35a8a5529fba0da` | 2557 | Hedefli kaynak/varlık incelemesi · A12 · Aşama 3: KV bilet tekrarına karşı atomik D1 başvuru ve erişim kaydı. |
| `functions/api/business-occupancy.js` | `5d4372d5b02d535c6e167e2ca6052cea5624350a` | 5202 | Hedefli kaynak/varlık incelemesi · A11/A16 |
| `functions/api/business-parking.js` | `501b2971174d1aa7891ceecadb4dcdfedfc513b1` | 2625 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/business.js` | `b8533c3ef1059e8b252e9fab64bc32afc295e853` | 2012 | Hedefli kaynak/varlık incelemesi · A11 |
| `functions/api/community-parking.js` | `88c3dff56f669201706a14e06c4c14e51d0740a9` | 7582 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPost, onRequestDelete sözleşmeleri ve JS sözdizimi · Aşama 3: GET cursor ve veri minimizasyonu. POST atomik kota ve eşzamanlı test. |
| `functions/api/contact-support.js` | `22c9bbe2f951e7372971a411e1758482d87e50d3` | 2457 | Hedefli kaynak/varlık incelemesi · A12 |
| `functions/api/flash-message-event.js` | `b3a216ea5cac43a86d753684bd796d68807ddac7` | 1275 | Aşama 2 yapı ve sözleşme kontrolü · onRequestPost sözleşmeleri ve JS sözdizimi |
| `functions/api/flash-message.js` | `4a064ea1deb8719254bbecf6f0f434aba367c42e` | 445 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/ispark-occupancy.js` | `fb6280e68fc3879eadcb38d69a53404443d2f776` | 7423 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/ispark-status.js` | `c0459ad87b5240ebb33a0b37640fb796383f4dcb` | 1465 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/ispark-upload.js` | `dcfe012137957fca042e987c106678dd6012e8aa` | 5380 | Aşama 2 yapı ve sözleşme kontrolü · onRequestPost sözleşmeleri ve JS sözdizimi |
| `functions/api/member-access.js` | `d268bd94c397608f929a3bf0a67d453466b1e3bf` | 1653 | Hedefli kaynak/varlık incelemesi · A02 |
| `functions/api/my-reports.js` | `e9f141f9757fd65a51ffa7a2f5f2a8052924a115` | 1641 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/nearby-push.js` | `59d717465512271f3dd7f76d8fe0870fb83f7b6b` | 4359 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPost, onRequestDelete sözleşmeleri ve JS sözdizimi · Hedefli inceleme: D1 sahiplik, atomik geçiş ve 409 davranışı |
| `functions/api/otp-preflight.js` | `0e559d2a2bf3a2adcd3255df2c1ba265c4fd1534` | 1507 | Hedefli kaynak/varlık incelemesi · A02/A14 |
| `functions/api/parking-accuracy-report.js` | `3cac38c563908624f316a9da305a17a57da45386` | 2903 | Aşama 2 yapı ve sözleşme kontrolü · onRequestPost sözleşmeleri ve JS sözdizimi |
| `functions/api/parking-exclusions.js` | `2a0836bcdb0d4e4d190e164750deec798775e144` | 945 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/parking.js` | `256363b32a10879d33dc464aff7141e8cabe9430` | 11533 | Hedefli kaynak/varlık incelemesi · A06 |
| `functions/api/push-subscription.js` | `7f9dbc42e9dd100f8d3f40e3446ff2c242c63e4f` | 3638 | Hedefli kaynak/varlık incelemesi · A10 |
| `functions/api/staff/capability.js` | `1c1f61e7ca91f474bc6588fe1a64776cf2e709fc` | 965 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/api/staff/parking-reports.js` | `940fbdc95ef7c7ff080a53154aa5d0c1d823b7f7` | 3099 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet, onRequestPatch sözleşmeleri ve JS sözdizimi |
| `functions/api/staff/tasks.js` | `fd9a6edfd047704803a1862480ac75d7c10d3286` | 4030 | Aşama 2 yapı ve sözleşme kontrolü · onRequest sözleşmeleri ve JS sözdizimi |
| `functions/api/support-status.js` | `0c530ce16cd83b543f36598e8b3700d9a620e82e` | 1623 | Hedefli kaynak/varlık incelemesi · A12 · Aşama 3: TTL, zaman damgası ve geçerli tokenla okuma testi. |
| `functions/api/tts.js` | `f041228bf3077aca44181ea46888dbc80ef33ec7` | 2530 | Hedefli kaynak/varlık incelemesi · A05/A22 |
| `functions/api/walking-route.js` | `90e6350f309b511c3c5f6016e95f98cc4bc8fe67` | 1135 | Aşama 2 yapı ve sözleşme kontrolü · onRequestGet sözleşmeleri ve JS sözdizimi |
| `functions/lib/nearby-push-delivery.js` | `c35ed3526de9987f4c68865b4aaf234cc9004a7f` | 1455 | Aşama 2 yapı ve sözleşme kontrolü · reserveNearbyPushDelivery, releaseNearbyPushDelivery, deleteExpiredPushSubscription sözleşmeleri ve JS sözdizimi |
| `functions/lib/nearby-push-recipients.js` | `64506eb1d8c6805e215aded6edd1de2b09010f81` | 3165 | Aşama 2 yapı ve sözleşme kontrolü · MAX_RADIUS_METERS, MAX_SUBSCRIPTION_AGE_DAYS, distanceMeters, findNearbyPushRecipients, isActiveNearbyReport, isStoredNearbyReportActive sözleşmeleri ve JS sözdizimi |
| `functions/lib/web-push.js` | `336ff62ca9c788a27f73309260dd5e5c81084fcd` | 4356 | Aşama 2 yapı ve sözleşme kontrolü · sendNearbyParkingPush sözleşmeleri ve JS sözdizimi |
| `icon.svg` | `0b7d63164ca94e66606de527ce066dd23fe096c0` | 4096 | Aşama 2 yapı ve sözleşme kontrolü · SVG yapısı ve 2 XML düğümü |
| `index.html` | `304a3ff9f7cf771aa815e652700525de2a779825` | 275600 | Hedefli kaynak/varlık incelemesi · A01–A07/A17–A21 |
| `isletme.html` | `c58a68c8634c718a6f468c4f3ef5593219c46c48` | 8235 | Aşama 2 yapı ve sözleşme kontrolü · 2 script, 16 DOM kimliği |
| `isletmeci.html` | `dea9fbbda786feb3eb5fa80414abca9aeba85185` | 5466 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 18 DOM kimliği |
| `manifest.webmanifest` | `230ff9d5cf67c62ed360e0f90c924c3a9b20eff5` | 605 | Aşama 2 yapı ve sözleşme kontrolü · JSON anahtarları name, short_name, description, lang, start_url, scope, display, background_color, theme_color, icons |
| `migrations/0002_business_locations.sql` | `36214c648ec2a468a3775f8d2d9b9992c13c490c` | 413 | Hedefli kaynak/varlık incelemesi · A11 |
| `migrations/0003_occupancy.sql` | `030ec65ac2c564d0f3cca14bb4fbc66a7154f526` | 147 | Hedefli kaynak/varlık incelemesi · A11 |
| `migrations/0004_business_hours.sql` | `c309f945f11a7f43a4dbccf40f1615ecdcc61f3d` | 145 | Aşama 2 yapı ve sözleşme kontrolü · business_hours |
| `migrations/0005_business_pricing.sql` | `3ec400117ec379a8244ea16de18961e470d0b08a` | 209 | Aşama 2 yapı ve sözleşme kontrolü · business_pricing |
| `migrations/0006_occupancy_history.sql` | `92bc0f559ac5d54779d9ad6c52764af43d4308ae` | 338 | Aşama 2 yapı ve sözleşme kontrolü · occupancy_history, idx_occupancy_history_business_time |
| `migrations/nearby_push.sql` | `71a1d44ddab324be90649b198ff66ffb7b414862` | 1127 | Aşama 2 yapı ve sözleşme kontrolü · nearby_push_subscriptions, idx_nearby_push_updated, nearby_push_deliveries · Hedefli inceleme: temiz kurulum sahiplik sütunu |
| `migrations/staging-parking-report-review-audit.sql` | `0f5f738596d2903571a59c378d274e7ebc9a1ec6` | 509 | Aşama 2 yapı ve sözleşme kontrolü · parking_report_review_audit, idx_parking_report_review_audit_report |
| `migrations/staging-staff-support.sql` | `7da7d60c424ac97e7fb690fe595cf3488f07c826` | 628 | Aşama 2 yapı ve sözleşme kontrolü · contact_support_requests, blocked_account_appeals, support_admin_replies |
| `nav-b-design.js` | `bfd28da2a1695364d9d7cf133f1b55f2c7c716cf` | 6089 | Aşama 2 yapı ve sözleşme kontrolü · 90 satır ve JS sözdizimi · Hedefli inceleme: görünüm yerleşimi ve bağlantı noktaları |
| `nav-cockpit.js` | `63c5c699b93e95fb571d2475afece83c0ddd4140` | 4088 | Aşama 2 yapı ve sözleşme kontrolü · 46 satır ve JS sözdizimi · Hedefli inceleme: eski görünüm yerleşimi |
| `navigation-voice.js` | `8135899cf439844a985864032cf5ad3e4a7e5190` | 2519 | Hedefli kaynak/varlık incelemesi · A05 |
| `notifications/index.html` | `bb696cb6a0622f85ea2fdcf906e59a9b847d16e6` | 10322 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 10 DOM kimliği |
| `package-lock.json` | `2eaf1c303b0a6569452a259cce6697240a8bfec5` | 59832 | Hedefli kaynak/varlık incelemesi · A22 |
| `package.json` | `f7699e3045c54f8362815722888ed0f133aa0e79` | 791 | Hedefli kaynak/varlık incelemesi · A22 |
| `paketler.html` | `808b1f48f3d20e984878927e584b3e3253548fd4` | 2239 | Aşama 2 yapı ve sözleşme kontrolü · 0 script, 0 DOM kimliği |
| `parking-report-admin.html` | `b8d667a09fed03ff5fd2a014f0d627c220cf8d14` | 8997 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 11 DOM kimliği |
| `rotapark-icon-180.png` | `2ea998daf4caf58e342f5901f24355f557cb51c8` | 58240 | Aşama 2 yapı ve sözleşme kontrolü · PNG, 180×180 |
| `rotapark-icon-192.png` | `06b51dd655cc3e921d6a9d5cbb86f26ee0071e06` | 65118 | Hedefli kaynak/varlık incelemesi · A20 |
| `rotapark-icon-512.png` | `37f1e074d27d11167a05d8aac1be3e68072adb23` | 376304 | Hedefli kaynak/varlık incelemesi · A20 |
| `schema.sql` | `e740dd09e2eb4caa6ef940b773f200358d692540` | 649 | Hedefli kaynak/varlık incelemesi · A11 |
| `scripts/android-native/RotaparkAuth.java` | `380617bb8516d957b5b8b6e0ffcbab229e223221` | 2117 | Aşama 2 yapı ve sözleşme kontrolü · 58 satır; metin ve bölüm yapısı · Aşama 3: Android uygulama modülü Java derlemesine dahil. |
| `scripts/audit_city_parking.py` | `8e785c5d535b8638169e7f2fe133cc0c96fff53f` | 4652 | Aşama 2 yapı ve sözleşme kontrolü · norm, Centers, distance girişleri ve Python AST |
| `scripts/build_entrance_evidence_checklist.py` | `b0ac19782755d9fbbbafb3b369f66284a7a79518` | 1556 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `scripts/check-android-master.sh` | `10b96267c8a689ab87e3c40a410e1a3f10628d9b` | 424 | Hedefli kaynak/varlık incelemesi · A23 |
| `scripts/check-js-syntax.cjs` | `23be756280296bc07f46e555f3f4a080fc16ab91` | 1433 | Aşama 2 yapı ve sözleşme kontrolü · 25 satır ve JS sözdizimi |
| `scripts/check-staff-pages.cjs` | `58368f8f6f48377ef797b912f7756026c0059e3c` | 1058 | Aşama 2 yapı ve sözleşme kontrolü · 20 satır ve JS sözdizimi |
| `scripts/collect_ispark_snapshot.py` | `ee60cfc9e8cb069eaeb95fde3d850bf6c4b939ea` | 2376 | Aşama 2 yapı ve sözleşme kontrolü · main girişleri ve Python AST |
| `scripts/export_approved_entrances.py` | `6b30e38be24e390776c041a75f76158922cb9de1` | 3465 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `scripts/export_national_entrance_review.py` | `354eb6ad38b889b5e31050df5cf03cc7dd48c9af` | 1118 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `scripts/extract_national_entrance_candidates.py` | `d4b03319fda301adc789bc1035cc33f4fc7fc611` | 3466 | Aşama 2 yapı ve sözleşme kontrolü · EntranceHandler girişleri ve Python AST |
| `scripts/extract_national_road_candidates.py` | `3f942bc63398fa9ef0dce001abbfa474d52d1ca8` | 3011 | Aşama 2 yapı ve sözleşme kontrolü · Handler girişleri ve Python AST |
| `scripts/import_izelman.py` | `9437a6eb11192853db77f04efef78e1de2832b4c` | 1865 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `scripts/import_national_parking.py` | `fef0c9811041a6cadc10fbf66523e633de162ab0` | 2280 | Aşama 2 yapı ve sözleşme kontrolü · record, Handler girişleri ve Python AST |
| `scripts/import_parking.py` | `6b4f16a4f0c48f324ef9f54d1f0cc600c93b386d` | 8780 | Aşama 2 yapı ve sözleşme kontrolü · detail, inside, Parking, cell girişleri ve Python AST |
| `scripts/prepare-android.cjs` | `c9a523e07b00ab469ea8be20e267150904de5def` | 2794 | Aşama 2 yapı ve sözleşme kontrolü · 66 satır ve JS sözdizimi · Hedefli inceleme: Capacitor şablon ve Android API 36/AGP hazırlığı |
| `scripts/prepare-mobile.cjs` | `05a18c93d4f00192770b7e14f1778954134f78ba` | 5583 | Hedefli kaynak/varlık incelemesi · A01/A24 |
| `scripts/prioritize_national_entrances.py` | `bea0a6e2081f79842db9ff957bf4b6a0b94f1627` | 2110 | Aşama 2 yapı ve sözleşme kontrolü · priority girişleri ve Python AST |
| `scripts/review_istanbul_boundary.py` | `8229a29da6b17a0ce2cb55786690aec9c601a863` | 8490 | Aşama 2 yapı ve sözleşme kontrolü · on_segment, ring_contains, contains, boundary_distance_m, main girişleri ve Python AST |
| `scripts/sync-android.cjs` | `7abbe56f5330d14547811568b6b9d2c1743bef3e` | 449 | Aşama 2 yapı ve sözleşme kontrolü · 9 satır ve JS sözdizimi · Hedefli inceleme: Android hazırlık giriş noktası |
| `scripts/test_istanbul_boundary.py` | `e131cd365383940856b4a936d8dd54fe4e7d9273` | 2461 | Aşama 2 yapı ve sözleşme kontrolü · BoundaryGeometryTests girişleri ve Python AST |
| `scripts/validate_approved_entrances_json.py` | `988b977a22e3b67f3e888eba8109903cfe2992ec` | 1236 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `scripts/validate_entrance_approvals.py` | `54a067d1503c280a422a45f0c7552d03c74ca5ce` | 2320 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `scripts/verify-android-apk.py` | `009790e96d80f8fcf51c02d3330d45c4c758bdb9` | 1418 | Hedefli kaynak/varlık incelemesi · A23 |
| `ses-testi.html` | `ba51be50a942679be44fbbfecc7891d8e8c820b3` | 2413 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 4 DOM kimliği |
| `src/android-mobile.js` | `a606b3d801dec18f2a119e446198d240777b694f` | 5189 | Hedefli kaynak/varlık incelemesi · A01–A03 |
| `src/nearby-push-controls.js` | `cc03fe1e4b16b70f5421d2831e288bd5530b6b71` | 2808 | Aşama 2 yapı ve sözleşme kontrolü · 38 satır ve JS sözdizimi |
| `src/nearby-push-opt-in.js` | `b4bcba4ac718c1aef3f56d47d08d1fd3ef95b766` | 3052 | Aşama 2 yapı ve sözleşme kontrolü · enableNearbyParkingPush, disableNearbyParkingPush sözleşmeleri ve JS sözdizimi · Hedefli inceleme: kayıt ve iptal uçları |
| `staff/capabilities/index.html` | `b29937af3bef87141c417cf3f00f407c8e4bf3c7` | 4751 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 4 DOM kimliği |
| `staff/index.html` | `522dbbff1f428b1f4d8d138bbc88ae312d46b1b8` | 5415 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 9 DOM kimliği |
| `staff/parking-reports/index.html` | `5b4b2083dfb12842c81a5084b7f2705ed59b6853` | 7567 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 5 DOM kimliği |
| `staff/permissions/index.html` | `7654a6eed0670c26ed50b515cf97f116c7d63d7b` | 5800 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 9 DOM kimliği |
| `staff/tasks/index.html` | `b8fae6606d0b961f20f78677e0aadc1b98e6fca4` | 1085 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 3 DOM kimliği |
| `staff/tasks/tasks.mjs` | `e9de377098540f9a506c3cb6ced5c672766b51be` | 9964 | Aşama 2 yapı ve sözleşme kontrolü · 208 satır ve JS sözdizimi |
| `supabase/account-deletion/20261125170000_account_deletion_requests.sql` | `b7c47efc30e0627d0a569fb28dc70b9837ce7d92` | 3256 | Hedefli kaynak/varlık incelemesi · A25 |
| `supabase/migrations/20261110_rotapark_role_audit.sql` | `f2fa6c28e1fe66263377eaa01a80e6094adb1e21` | 3346 | Hedefli kaynak/varlık incelemesi · A14 |
| `supabase/migrations/20261110_rotapark_roles.sql` | `f10bd5233c7c2e962625b6c3e988d7a52e73f78c` | 3910 | Hedefli kaynak/varlık incelemesi · A14 |
| `supabase/migrations/20261110_rotapark_user_lookup.sql` | `e954ddf5cba877c566f412309532f0fd3c3d093c` | 1249 | Aşama 2 yapı ve sözleşme kontrolü · public.rotapark_find_user |
| `supabase/migrations/20261111_rotapark_member_ban_reasons.sql` | `978da9203b6f0841df17a59bcd9b35cfe463c48c` | 2438 | Aşama 2 yapı ve sözleşme kontrolü · public.rotapark_set_member_block_with_reason, public.rotapark_my_ban_reason, public.rotapark_founder_ban_reason |
| `supabase/migrations/20261111_rotapark_member_bans.sql` | `b2bc3c177e8a146b3d7bd0687226d30fcea5a51b` | 3455 | Hedefli kaynak/varlık incelemesi · A14 |
| `supabase/migrations/20261111_rotapark_members_directory.sql` | `9b8719c3a8a1e76bf79e9a6629b19145ed9ae8dc` | 1587 | Aşama 2 yapı ve sözleşme kontrolü · public.rotapark_list_members |
| `supabase/migrations/20261111_rotapark_otp_preflight.sql` | `eddc962a9cbb088e07635a15b3c41ce0d5079728` | 561 | Aşama 2 yapı ve sözleşme kontrolü · public.rotapark_email_is_blocked |
| `supabase/migrations/20261119030000_staff_permissions.sql` | `e9869dab36523c8a2eccd865f014234fb587b868` | 7856 | Hedefli kaynak/varlık incelemesi · A08/A09/A14 |
| `supabase/migrations/20261121090000_staff_member_tasks.sql` | `ac3e9d2e6a6243d13d38421c8e91ad8b55fbd11a` | 2323 | Hedefli kaynak/varlık incelemesi · A09/A14 |
| `supabase/migrations/20261121150000_staging_member_unblock.sql` | `c39168b27a704411b39ac625d9f05b0fca667a1c` | 2822 | Hedefli kaynak/varlık incelemesi · A09/A14 |
| `supabase/staging-member-unblock-postflight.sql` | `ff77ff9df75068d987b2478ea562b99478925805` | 1509 | Aşama 2 yapı ve sözleşme kontrolü · 16 satır, ön/son koşul SQL |
| `supabase/staging-member-unblock-preflight.sql` | `e986c561991c8ae3cc88aa645ce3215ff00f4364` | 1905 | Aşama 2 yapı ve sözleşme kontrolü · 18 satır, ön/son koşul SQL |
| `supabase/verification/staging-member-unblock-preflight.sql` | `67a6b0b2ecb79107b8b9d757ce2464aa98063f1a` | 2062 | Aşama 2 yapı ve sözleşme kontrolü · 53 satır, ön/son koşul SQL |
| `supabase/verify_staff_permissions.sql` | `fcb550e7f6e294056d20267056659fb12cf841d2` | 2563 | Aşama 2 yapı ve sözleşme kontrolü · 63 satır, ön/son koşul SQL |
| `support-archive/index.html` | `ea9b0c6b15c7196a1a3cf9fb2beb078d1b70f54e` | 3311 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 3 DOM kimliği |
| `support-notifications.js` | `7547cf495f8d0864fabb7322523a4d06253dead6` | 6290 | Aşama 2 yapı ve sözleşme kontrolü · 27 satır ve JS sözdizimi · Hedefli inceleme: tarayıcıda destek erişim tokenı ve kapsam · Aşama 3: Süre sonu API sonucu gösterim ve yerel token temizliği sonraki adım. |
| `sw.js` | `4e6f32617966fb582a78c89a988c07257d0b2e8a` | 2835 | Aşama 2 yapı ve sözleşme kontrolü · 33 satır ve JS sözdizimi · Hedefli inceleme: web shell ve bildirim olayları |
| `tests/account-deletion-assertions.sql` | `24737fb4279c2eca091ced575e53a14c9cfc926f` | 1911 | Hedefli kaynak/varlık incelemesi · A25 |
| `tests/account-deletion-security.sql` | `61e80b63accc37c141bd86f5407cf46add62149b` | 1246 | Hedefli kaynak/varlık incelemesi · A25 |
| `tests/android-local-startup.test.mjs` | `6a1b92cbf6893b81e132288a26ec123a7c4785cf` | 15441 | Hedefli kaynak/varlık incelemesi · A01/A02/A03/A06 |
| `tests/app-smoke.test.mjs` | `b601aa64fb20188fba42ba5fc033a2ce336bdbfc` | 21821 | Hedefli kaynak/varlık incelemesi · A04/A06/A21 |
| `tests/approved-entrance-api.test.mjs` | `53c6729a386d0090aeaaaae939d8980f7ef169ae` | 2451 | Aşama 2 yapı ve sözleşme kontrolü · 5 test tanımı ve JS sözdizimi |
| `tests/auth-config.test.mjs` | `6a5629c501663cba1e5adcba230526bc2bde986f` | 1045 | Aşama 2 yapı ve sözleşme kontrolü · 2 test tanımı ve JS sözdizimi |
| `tests/business-parking.test.mjs` | `c50af42faed90214cd5225e0e838e6b29a15cb3e` | 2599 | Aşama 2 yapı ve sözleşme kontrolü · 2 test tanımı ve JS sözdizimi |
| `tests/community-parking.test.mjs` | `d32eb34d479ea0c10d31d8b7cee56e26936fe980` | 3193 | Aşama 2 yapı ve sözleşme kontrolü · 4 test tanımı ve JS sözdizimi · Aşama 3: KV cursor ve eşzamanlı yeni kota vakaları. |
| `tests/ispark-occupancy.test.mjs` | `21b8e8826cdb07b86c70acf4ac64e5bb03e9fcda` | 2341 | Aşama 2 yapı ve sözleşme kontrolü · 1 test tanımı ve JS sözdizimi |
| `tests/nearby-push.test.mjs` | `f6d513504110ba403187294b0eea555c38d47ca8` | 5041 | Aşama 2 yapı ve sözleşme kontrolü · 6 test tanımı ve JS sözdizimi · Hedefli inceleme: mevcut sahiplik regresyonu |
| `tests/parking-api.test.mjs` | `9f28e6938bc38a60ce7e10dbb1b13e519f46163a` | 9723 | Aşama 2 yapı ve sözleşme kontrolü · 17 test tanımı ve JS sözdizimi |
| `tests/rotapark-smoke.cjs` | `16be2113e67c4fc235ec5b12d77a6f613bbac1d4` | 3097 | Aşama 2 yapı ve sözleşme kontrolü · 0 test tanımı ve JS sözdizimi |
| `tests/staff-capability.test.mjs` | `02ae11cc78eae30532585e353aec70393f915800` | 2976 | Aşama 2 yapı ve sözleşme kontrolü · 5 test tanımı ve JS sözdizimi |
| `tests/staff-parking-reports.test.mjs` | `2e3c1756bd872b9bd46ad0090486d605d51434a2` | 5592 | Aşama 2 yapı ve sözleşme kontrolü · 10 test tanımı ve JS sözdizimi |
| `tests/staff-permissions-gate.test.mjs` | `457c977bbea4e97d64d6d9ed554a52cc4e8b42e3` | 2638 | Aşama 2 yapı ve sözleşme kontrolü · 9 test tanımı ve JS sözdizimi |
| `tests/staff-tasks.test.mjs` | `09472f7b100df0e1e2ff273a1754d879afd330a8` | 4294 | Aşama 2 yapı ve sözleşme kontrolü · 3 test tanımı ve JS sözdizimi |
| `tests/staging-d1-migrations.test.mjs` | `93fadd7a7483e34514846368e705f4f62385b3ff` | 3802 | Aşama 2 yapı ve sözleşme kontrolü · 4 test tanımı ve JS sözdizimi |
| `tests/staging-member-unblock-contract.test.mjs` | `919c0973c138544d31137d6cda25f9ca8b22fe72` | 1709 | Aşama 2 yapı ve sözleşme kontrolü · 4 test tanımı ve JS sözdizimi |
| `tests/staging-member-unblock-preflight.test.mjs` | `1b655a667a04f34ff970d53d472128e5268cfd6d` | 1354 | Aşama 2 yapı ve sözleşme kontrolü · 2 test tanımı ve JS sözdizimi |
| `tests/staging-member-unblock-ui.test.mjs` | `6294eab01b0fea7bea6ea2a4062aed09b33342be` | 1564 | Aşama 2 yapı ve sözleşme kontrolü · 4 test tanımı ve JS sözdizimi |
| `tests/test_approval_csv_schema.py` | `32ab37b20cf10e976f31420930f0eaf96ae33aeb` | 2558 | Aşama 2 yapı ve sözleşme kontrolü · Python AST |
| `themes/android-header.css` | `649b93f965bdcac734615f52d6d81d6817cb8dd1` | 1813 | Aşama 2 yapı ve sözleşme kontrolü · 48 satır; metin ve bölüm yapısı |
| `themes/rotapark-gold-r-pin.svg` | `f7e83e4035004f3e32b7b2d7d9ed4b0910ae7014` | 806 | Aşama 2 yapı ve sözleşme kontrolü · SVG yapısı ve 13 XML düğümü |
| `themes/rotapark-ilk-eskiz-ust-gorsel.jpg` | `0be9cccfad1dd95fe45b28bd397ccecca2364b89` | 77297 | Hedefli kaynak/varlık incelemesi · A20 |
| `themes/rotapark-premium-home.css` | `a2f6dfcfec20d43cdb29f9a0ef9646152d12972d` | 32536 | Aşama 2 yapı ve sözleşme kontrolü · 662 satır; metin ve bölüm yapısı |
| `themes/rotapark-premium-home.js` | `7f9bd403584f5ffb4f48663ddc4750faf0d4f135` | 3789 | Aşama 2 yapı ve sözleşme kontrolü · 40 satır ve JS sözdizimi |
| `themes/rotapark-turkiye-gold-hero.svg` | `c4a4cc7fffabc22f018ea22b742938fc5b48c40b` | 4995 | Hedefli kaynak/varlık incelemesi · A20 |
| `version.json` | `774f7c78fb548245a4dd2481f88108858c36bb46` | 19 | Aşama 2 yapı ve sözleşme kontrolü · JSON anahtarları version |
| `workers/nearby-push-worker.js` | `69eef0d3fac8faded0e2ac20bf17f6677a0c98aa` | 3365 | Aşama 2 yapı ve sözleşme kontrolü · 57 satır ve JS sözdizimi · Hedefli inceleme: sahip, gönderici ve mesafe filtreleri |
| `wrangler.nearby-push.toml` | `548543a0d340be668d6bf575c12c53cdad5192fa` | 880 | Aşama 2 yapı ve sözleşme kontrolü · TOML bölümleri name, main, compatibility_date, keep_vars, queues, d1_databases, kv_namespaces |
| `yonetim.html` | `2b7114e31a23b675e16fdc898181e13e9b2a8f4a` | 6069 | Aşama 2 yapı ve sözleşme kontrolü · 1 script, 6 DOM kimliği |

## Dördüncü aşama

Bu aşamada `index.html` rota çizimi, kamera ve Türkçe komut uçları ile silme kuyruğunun PostgreSQL bağımlılıkları davranış testleriyle incelendi. 193 başlangıç yolu ve ikinci aşamanın 148 dosya kontrolü matriste korunuyor. Kalan kapsamın ayrıntılı satır incelemesi açık.

## Nihai kaynak onarımı

Nihai hedefli inceleme yönetim API middleware’leri, silme adımı sözleşmesi, geçmiş kapasite/doluluk sorgusu, rota önerisi, fiyat serileştirme, destek takip ve iOS hazırlık yollarını kapsadı. Önceki 193 dosya envanteri korunuyor. Kalan tam satır ve davranış denetimi açık.

# Koçluk Takip

Koçluk Takip · Eğitim koçluğu paneli.

- Öğretmen ve öğrenciler kullanıcı adı ve şifreyle girer.
- Öğrenci yalnızca kendi sonuçlarını görür; hiçbir şeyi değiştiremez.
- Raporlar A4'e göre düzenlidir: "PDF olarak kaydet" → tarayıcının yazdır penceresinde "PDF olarak kaydet".

Öğrenci bilgileri bu depoda değil, Firebase'de durur. `ayar.js` içindeki Firebase ayarları gizli değildir; erişimi `firestore.rules` korur.

## Yayından önce

Her güncellemeden önce `python testler/calistir.py` çalıştırılır (kurulum: `pip install playwright && playwright install chromium`). Ziyaretçi, öğrenci, veli ve öğretmen ekranlarını telefon ve bilgisayar boyutunda, örnek veriyle gezer; gerçek kayıtlara bağlanmaz. GitHub aynı kontrolü her yüklemeden sonra yeniden yapar. Hata varsa yayınlanmaz.

`fb/` klasörü Firebase'in 10.12.2 sürümünün siteden sunulan kopyasıdır. `firestore.rules` değişince Firebase konsolunda ayrıca yayımlanmalıdır.

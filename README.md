# Pamacs fogat mos

Magyar fogmosós játék, amelyet egy Bluetooth-os Sonicare For Kids (HX63xx) fogkefe irányít. Amíg megy a kefe, Pamacs fogai tisztulnak. Két perc után ajándékdoboz jár, reggel és este egy-egy.

- **Naptár és sorozat:** egy nap reggeli (14 óráig) és esti fogmosással teljes. Hét teljes nap után pajzs jár (legfeljebb kettő), egy pajzs egy kihagyott napot véd meg.
- **Kincsek:** hat gyűjtemény, 48 kincs, utána ugyanezek aranyban. Ismétlődő ajándék nincs.
- **Érmek:** 14 darab. **Ruhatár:** hét ruha a fogmosások száma szerint.

- **Játék:** https://zsrolandict.github.io/toothbrush2/ (Android, Chrome). Bluetooth nélkül kétperces óra indítható.
- **Műszaki próba naplóval:** [proba.html](https://zsrolandict.github.io/toothbrush2/proba.html)
- A kefe csak időt és állapotot küld. Azt nem tudja a játék, hogy ki hol és milyen jól mos.
- **Mentés:** minden fogmosás után automatikus, egy előző példánnyal. A Mentés fülön fájlba letölthető és visszatölthető.
- A napló a böngészőben marad, semmit nem küld el. A kefe sorozatszámát nem olvassa ki.
- Teszt: `npm test`. Külső függőség és hangfájl nincs, a rajz saját.

Nem hivatalos projekt, nincs kapcsolatban a Philipsszel. A Bluetooth-azonosítók forrása: [mtheli/philips_sonicare_ble](https://github.com/mtheli/philips_sonicare_ble) (MIT).

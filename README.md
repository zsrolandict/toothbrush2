# Pamacs fogat mos

Magyar fogmosós játék, amelyet egy Bluetooth-os Sonicare For Kids (HX63xx) fogkefe irányít. Amíg megy a kefe, Pamacs fogai tisztulnak. Két perc után matrica jár, reggel és este egy-egy, a fogmosások számával pedig Pamacs ruhái is megnyílnak.

- **Játék:** https://zsrolandict.github.io/toothbrush2/ (Android, Chrome). Bluetooth nélkül kétperces óra indítható.
- **Műszaki próba naplóval:** [proba.html](https://zsrolandict.github.io/toothbrush2/proba.html)
- A kefe csak időt és állapotot küld. Azt nem tudja a játék, hogy ki hol és milyen jól mos.
- A napló a böngészőben marad, semmit nem küld el. A kefe sorozatszámát nem olvassa ki.
- Teszt: `npm test`. Külső függőség és hangfájl nincs, a rajz saját.

Nem hivatalos projekt, nincs kapcsolatban a Philipsszel. A Bluetooth-azonosítók forrása: [mtheli/philips_sonicare_ble](https://github.com/mtheli/philips_sonicare_ble) (MIT).

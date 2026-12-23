# Derpy fogat mos

Magyar fogmosós játék, amelyet egy Bluetooth-os Sonicare For Kids (HX63xx) fogkefe irányít. Amíg megy a kefe, Derpy fogai tisztulnak. Két perc után ajándékdoboz jár, reggel és este egy-egy.

- **Naptár és sorozat:** egy nap reggeli (hajnali 4-től 14 óráig) és esti fogmosással teljes. Hét teljes nap után pajzs jár (legfeljebb kettő), egy pajzs egy kihagyott napot véd meg.
- **Kincsek:** hat gyűjtemény, 48 rajzolt kincs négy ritkasággal, utána ugyanezek aranyban. Ismétlődő ajándék nincs.
- **Derpy:** etetés (a falatok elfogynak, és bemaszatolják a fogát), 20 ruha fejre, szemre és nyakba, 14 bundaszínező spray, 9 háttér. Minden fogmosás egy új holmit és két falatot hoz.
- **Érmek:** 16 darab.
- **Hang:** saját szerzemény, reggel pörgős, este altatós; Derpy a telefon magyar beszédhangján szól.
- **Mentés:** minden fogmosás után automatikus, egy előző példánnyal. A Mentés fülön fájlba letölthető és visszatölthető.
- **Automatikus mentés (nem kötelező):** a Mentés fülön bekapcsolható. A játék a szülő saját, privát GitHub-tárolójába menti a `mentes/derpy.json` fájlt; ehhez csak arra az egy tárolóra szóló, „Contents: Read and write” jogú kulcs kell. A kulcs a telefonon marad. Nyilvános tárolóba nem ment.
- Enélkül a napló a böngészőben marad, semmit nem küld el. A kefe sorozatszámát nem olvassa ki.
- Teszt: `npm test`. Külső függőség és hangfájl nincs, a rajz saját.

Nem hivatalos projekt, nincs kapcsolatban a Philipsszel. A Bluetooth-azonosítók forrása: [mtheli/philips_sonicare_ble](https://github.com/mtheli/philips_sonicare_ble) (MIT).

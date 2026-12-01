window.KPREP=(function(){
"use strict";
const D={"topic": "exam-ray-optics-pre", "title": "แบบทดสอบก่อนสอบกลางภาค เรื่อง แสงเชิงรังสี", "grade": "ฟิสิกส์ ม.5", "x": "eyJrZXkiOiAiMTMyMzEzMjQyMzQzMjMzMTIyMjEyMzM0NDExNDE0IiwgIndoeSI6IFsi4Lij4Lix4LiH4Liq4Li14Liq4Liw4LiX4LmJ4Lit4LiZ4LiX4Liz4Lih4Li44LihIDkwwrAg4oiSIDUwwrAgPSA0MMKwIOC4geC4seC4muC4geC4o+C4sOC4iOC4gSBBIOC5g+C4meC4quC4suC4oeC5gOC4q+C4peC4teC5iOC4ouC4oeC4l+C4teC5iOC4oeC4teC4oeC4uOC4oeC4o+C4sOC4q+C4p+C5iOC4suC4h+C4geC4o+C4sOC4iOC4gSA3MMKwIOC4o+C4seC4h+C4quC4teC4iOC4tuC4h+C4l+C4s+C4oeC4uOC4oSAxODDCsCDiiJIgNzDCsCDiiJIgNDDCsCA9IDcwwrAg4LiB4Lix4Lia4LiB4Lij4Liw4LiI4LiBIEIg4Lih4Li44Lih4LiV4LiB4LiB4Lij4Liw4LiX4Lia4LmB4Lil4Liw4Lih4Li44Lih4Liq4Liw4LiX4LmJ4Lit4LiZ4LiX4Li14LmIIEIgPSA5MMKwIOKIkiA3MMKwID0gMjDCsCIsICLguJXguLLguKrguLnguIfguIjguLLguIHguJ7guLfguYnguJkgMTUwIGNtIOC4guC4reC4muC4peC5iOC4suC4h+C4reC4ouC4ueC5iOC4geC4tuC5iOC4h+C4geC4peC4suC4h+C4o+C4sOC4q+C4p+C5iOC4suC4h+C4leC4suC4geC4seC4muC5gOC4l+C5ieC4siA9IDc1IGNtIOC4guC4reC4muC4muC4meC4reC4ouC4ueC5iOC4geC4tuC5iOC4h+C4geC4peC4suC4h+C4o+C4sOC4q+C4p+C5iOC4suC4h+C4leC4suC4geC4seC4muC4qOC4teC4o+C4qeC4sCA9IDE1NSBjbSDguIHguKPguLDguIjguIHguKLguLLguKcgMTU1IOKIkiA3NSA9IDgwIGNtIiwgIuC4oOC4suC4nuC4guC4reC4h+C4leC4tuC4geC4reC4ouC4ueC5iOC4q+C4peC4seC4h+C4geC4o+C4sOC4iOC4geC5gOC4m+C5h+C4meC4o+C4sOC4ouC4sCBkIOC5gOC4l+C5iOC4suC4geC4seC4muC4o+C4sOC4ouC4sOC4leC4tuC4geC4luC4tuC4h+C4geC4o+C4sOC4iOC4gSDguIjguLLguIHguKrguLLguKHguYDguKvguKXguLXguYjguKLguKHguITguKXguYnguLLguKIgMC4xNS8wLjMwID0gMzAvKDAuMzAgKyBkKSDguYTguJTguYkgMC4zMCArIGQgPSA2MCBtIOC4iOC4tuC4h+C5hOC4lOC5iSBkID0gNTkuNyBtIiwgIuC4oOC4suC4nuC5geC4o+C4geC4reC4ouC4ueC5iOC4q+C4peC4seC4h+C4geC4o+C4sOC4iOC4gSBBIDEwIGNtIOC4iOC4tuC4h+C4reC4ouC4ueC5iOC4q+C5iOC4suC4h+C4geC4o+C4sOC4iOC4gSBCIDEwICsgMzAgPSA0MCBjbSDguKDguLLguJ7guJfguLXguYjguKrguK3guIfguK3guKLguLnguYjguKvguKXguLHguIfguIHguKPguLDguIjguIEgQiA0MCBjbSDguKfguLHguJXguJbguLjguK3guKLguLnguYjguKvguJnguYnguLLguIHguKPguLDguIjguIEgQiAyMCBjbSDguKPguLDguKLguLDguIjguLLguIHguKfguLHguJXguJbguLjguJbguLbguIfguKDguLLguJ7guJfguLXguYjguKrguK3guIcgPSAyMCArIDQwID0gNjAgY20iLCAi4LmA4LiX4Li14Lii4Lia4LiB4Lix4Lia4LiB4Lij4Liw4LiI4LiB4LiL4Li24LmI4LiH4LmE4Lib4LiB4Lix4Lia4Lij4LiW4Lii4LiZ4LiV4LmMIOC4o+C4luC4iOC4seC4geC4o+C4ouC4suC4meC4ouC4meC4leC5jOC4luC4reC4ouC4q+C5iOC4suC4h+C4lOC5ieC4p+C4ouC4reC4seC4leC4o+C4suC5gOC4o+C5h+C4pyAyMCDiiJIgMTUgPSA1IG0vcyDguKDguLLguJ7guYPguJnguIHguKPguLDguIjguIHguYDguIfguLLguKPguLLguJrguYDguITguKXguLfguYjguK3guJnguJfguLXguYjguYDguJfguLXguKLguJrguIHguLHguJrguIHguKPguLDguIjguIHguJTguYnguKfguKLguK3guLHguJXguKPguLLguYDguKPguYfguKfguYDguJfguYjguLLguIHguLHguJrguKfguLHguJXguJbguLgg4LiE4Li34LitIDUgbS9zIiwgIuC4q+C4oeC4uOC4meC4geC4o+C4sOC4iOC4gSAyMi41wrAg4Lij4Lix4LiH4Liq4Li14Liq4Liw4LiX4LmJ4Lit4LiZ4LmA4Lia4LiZ4LmE4LibIDIgw5cgMjIuNcKwID0gNDXCsCDguIjguLbguIfguYTguJTguYkgeCA9IDIuMCB0YW4gNDXCsCA9IDIuMCBtIiwgIjEvc+KAsiA9IDEvMTUg4oiSIDEvMjAgPSAxLzYwIOC5hOC4lOC5iSBz4oCyID0gKzYwIGNtIOC5gOC4m+C5h+C4meC4oOC4suC4nuC4iOC4o+C4tOC4hyDguK3guKLguLnguYjguJTguYnguLLguJnguYDguJTguLXguKLguKfguIHguLHguJrguKfguLHguJXguJbguLgg4Lij4Liw4Lii4Liw4Lir4LmI4Liy4LiH4LiB4Lix4LiZID0gNjAg4oiSIDIwID0gNDAgY20iLCAi4Lig4Liy4Lie4LmA4Liq4Lih4Li34Lit4LiZ4Lir4Lix4Lin4LiV4Lix4LmJ4LiHIE0gPSArMS80IOC4iOC4tuC4h+C5hOC4lOC5iSBz4oCyID0g4oiSMTUgY20gwrcgMS9mID0gMS82MCDiiJIgMS8xNSA9IOKIkjMvNjAg4LmE4LiU4LmJIGYgPSDiiJIyMCBjbSDguKPguLHguKjguKHguLXguITguKfguLLguKHguYLguITguYnguIcgUiA9IDIgw5cgMjAgPSA0MCBjbSIsICLguKDguLLguJ7guIjguKPguLTguIcgTSA9IOKIkjI6IDEvcyArIDEvKDJzKSA9IDEvMjAg4LmE4LiU4LmJIHMgPSAzMCBjbSDCtyDguKDguLLguJ7guYDguKrguKHguLfguK3guJkgTSA9ICsyOiAxL3Mg4oiSIDEvKDJzKSA9IDEvMjAg4LmE4LiU4LmJIHMgPSAxMCBjbSDguKvguYjguLLguIfguIHguLHguJkgMzAg4oiSIDEwID0gMjAgY20iLCAi4LiI4Liy4LiBIDEvc+KAsiA9IDEvZiDiiJIgMS9zIOC4iOC4uOC4lOC4leC4seC4lOC5geC4geC4meC4leC4seC5ieC4h+C4hOC4t+C4rSAxL2YgPSAwLjA0IGNt4oG7wrkg4LmE4LiU4LmJIGYgPSAyNSBjbSDguKPguLHguKjguKHguLXguITguKfguLLguKHguYLguITguYnguIcgUiA9IDJmID0gNTAgY20iLCAicyA9IDMwIGNtOiAxL3PigLIgPSAxLzEwIOKIkiAxLzMwIOC5hOC4lOC5iSBz4oCyID0gMTUgY20gwrcgcyA9IDE1IGNtOiAxL3PigLIgPSAxLzEwIOKIkiAxLzE1IOC5hOC4lOC5iSBz4oCyID0gMzAgY20g4Lig4Liy4Lie4LmA4Lil4Li34LmI4Lit4LiZ4Lit4Lit4LiB4Lir4LmI4Liy4LiH4LiI4Liy4LiB4LiB4Lij4Liw4LiI4LiBIDE1IGNtIiwgIuC4oOC4suC4nuC4iOC4suC4geC4geC4o+C4sOC4iOC4geC5gOC4h+C4suC4o+C4suC4muC4reC4ouC4ueC5iOC4q+C4peC4seC4h+C4geC4o+C4sOC4iOC4geC5gOC4h+C4suC4o+C4suC4miAyMCBjbSDguITguLfguK3guK3guKLguLnguYjguKvguKXguLHguIfguIHguKPguLDguIjguIHguJnguLnguJkgMTAgY20g4LiI4Li24LiH4LmE4LiU4LmJIHPigLIgPSDiiJIxMCBjbSDCtyAxL2YgPSAxLzMwIOKIkiAxLzEwID0g4oiSMi8zMCDguYTguJTguYkgZiA9IOKIkjE1IGNtIOC4hOC4p+C4suC4oeC4ouC4suC4p+C5guC4n+C4geC4seC4qiAxNSBjbSIsICLguJzguLTguKfguKPguK3guKLguJXguYjguK3guILguJnguLLguJnguIHguLHguJkgbiBzaW4gzrgg4Lih4Li14LiE4LmI4Liy4LiE4LiH4LiX4Li14LmI4LiX4Li44LiB4LiK4Lix4LmJ4LiZICgxKSgwLjgpID0gKDQvMykgc2luIM64IOC5hOC4lOC5iSBzaW4gzrggPSAwLjYg4LiI4Li24LiH4LmE4LiU4LmJIM64ID0gMzfCsCDguYTguKHguYjguILguLbguYnguJnguIHguLHguJrguIrguLHguYnguJnguJnguYnguLPguKHguLHguJkiLCAi4Lit4Lix4LiV4Lij4Liy4LmA4Lij4LmH4Lin4LmB4Liq4LiH4LmD4LiZ4LmB4LiB4LmJ4LinIHYgPSBjL24gPSAyIMOXIDEw4oG4IG0vcyDCtyB0ID0gMC4zMC8oMiDDlyAxMOKBuCkgPSAxLjUgw5cgMTDigbvigbkgcyIsICJuIOC4guC4reC4hyBBID0gMS9zaW4gMzDCsCA9IDIgwrcgbiDguILguK3guIcgQiA9IDEvc2luIDYwwrAgPSAyL+KImjMgwrcgc2luIM64YyA9ICgyL+KImjMpLzIgPSAxL+KImjMgPSDiiJozLzMiLCAi4LmB4Liq4LiH4LiV4LiB4LiB4Lij4Liw4LiX4Lia4LiU4LmJ4Liy4LiZ4LiV4Lij4LiH4LiC4LmJ4Liy4Lih4Lih4Li44Lih4LiJ4Liy4LiB4LiU4LmJ4Lin4Lii4Lih4Li44LihIDQ1wrAg4LiV4LmJ4Lit4LiH4LmD4Lir4LmJIDQ1wrAg4LmE4Lih4LmI4LiZ4LmJ4Lit4Lii4LiB4Lin4LmI4Liy4Lih4Li44Lih4Lin4Li04LiB4Lik4LiVIHNpbiA0NcKwIOKJpSAxL24g4LmE4LiU4LmJIG4g4omlIOKImjIgPSAxLjQxIiwgIuC4hOC4p+C4suC4oeC4peC4tuC4geC4m+C4o+C4suC4geC4j+C4o+C4p+C4oSA9IDIwLyg0LzMpICsgMTUvMS41ID0gMTUgKyAxMCA9IDI1IGNtIiwgIuC4l+C4teC5iOC4guC4reC4muC5geC4nOC5iOC4mSDguKHguLjguKHguJXguIHguIHguKPguLDguJfguJrguYDguJfguYjguLLguIHguLHguJrguKHguLjguKHguKfguLTguIHguKTguJUgc2luIM64YyA9IDMvNCDguIjguLbguIfguYTguJTguYkgY29zIM64YyA9IOKImjcvNCDguYHguKXguLAgdGFuIM64YyA9IDMv4oiaNyDCtyByID0g4oiaNyDDlyAzL+KImjcgPSAzIG0iLCAi4Liq4Lit4LiH4LiV4Liz4LmB4Lir4LiZ4LmI4LiH4Liq4Lil4Lix4Lia4LiE4LmI4LiyIHMg4LiB4Lix4LiaIHPigLIg4LiB4Lix4LiZIHMgKyBz4oCyID0gOTAg4LmB4Lil4LiwIHPigLIg4oiSIHMgPSAzMCDguYTguJTguYkgcyA9IDMwIGNtLCBz4oCyID0gNjAgY20gwrcgMS9mID0gMS8zMCArIDEvNjAg4LmE4LiU4LmJIGYgPSAyMCBjbSIsICLguYDguKXguJnguKrguYzguYDguKfguYnguLIgZiA9IOKIkjEyIGNtIMK3IDEvc+KAsiA9IOKIkjEvMTIg4oiSIDEvMjQgPSDiiJIzLzI0IOC5hOC4lOC5iSBz4oCyID0g4oiSOCBjbSDCtyBNID0g4oiSc+KAsi9zID0gOC8yNCA9IDEvMyDCtyB54oCyID0gNCDDlyAxLzMgPSA0LzMgY20iLCAi4LmA4Lil4LiZ4Liq4LmM4LiK4Li04LmJ4LiZ4LmB4Lij4LiBOiAxL3PigLIgPSAxLzEwIOKIkiAxLzE1IOC5hOC4lOC5iSBz4oCyID0gMzAgY20sIE0gPSDiiJIyIMK3IOC4oOC4suC4nuC4meC4teC5ieC5gOC4m+C5h+C4meC4p+C4seC4leC4luC4uOC4guC4reC4h+C5gOC4peC4meC4quC5jOC4iuC4tOC5ieC4meC4l+C4teC5iOC4quC4reC4hyBzID0gNjAg4oiSIDMwID0gMzAgY206IDEvc+KAsiA9IDEvMjAg4oiSIDEvMzAg4LmE4LiU4LmJIHPigLIgPSA2MCBjbSwgTSA9IOKIkjIgwrcg4LiB4Liz4Lil4Lix4LiH4LiC4Lii4Liy4Lii4Lij4Lin4LihICjiiJIyKSjiiJIyKSA9ICs0IOC4oOC4suC4nuC4iOC4o+C4tOC4hyDguKvguLHguKfguJXguLHguYnguIciLCAi4Lij4Liw4Lii4Liw4LiZ4LmJ4Lit4Lii4LiX4Li14LmI4Liq4Li44LiU4Lij4Liw4Lir4Lin4LmI4Liy4LiH4Lin4Lix4LiV4LiW4Li44LiB4Lix4Lia4Lig4Liy4Lie4LiI4Lij4Li04LiH4LmA4LiX4LmI4Liy4LiB4Lix4LiaIDRmIOC4iOC4tuC4h+C5hOC4lOC5iSBmID0gMjAgY20gwrcgMS9z4oCyID0gMS8yMCDiiJIgMS8zMCA9IDEvNjAg4LmE4LiU4LmJIHPigLIgPSA2MCBjbSIsICLguKDguLLguJ7guYDguKrguKHguLfguK3guJkgc+KAsiA9IOKIkjI1IGNtIMK3IDEvcyA9IDEvMTAgKyAxLzI1ID0gNy81MCDguYTguJTguYkgcyA9IDUwLzcgY20gwrcgTSA9IOKIknPigLIvcyA9IDI1IMOXIDcvNTAgPSAzLjUgwrcgeeKAsiA9IDIgw5cgMy41ID0gNyBtbSIsICLguKDguLLguJ7guIvguYnguK3guJnguIHguLHguJrguKfguLHguJXguJbguLjguYTguJTguYnguYDguKHguLfguYjguK3guYHguKrguIfguKvguKXguLHguIfguJzguYjguLLguJnguYDguKXguJnguKrguYzguYDguJvguYfguJnguKPguLHguIfguKrguLXguILguJnguLLguJkg4LiV4LiB4LiV4Lix4LmJ4LiH4LiJ4Liy4LiB4LiB4Lij4Liw4LiI4LiB4LmB4Lil4LmJ4Lin4Lii4LmJ4Lit4LiZ4LiX4Liy4LiH4LmA4LiU4Li04LihIOC4p+C4seC4leC4luC4uOC4iOC4tuC4h+C4reC4ouC4ueC5iOC4l+C4teC5iOC5guC4n+C4geC4seC4qiBmID0gMTggY20gwrcgMS9z4oCyID0gMS8xOCDiiJIgMS8yNyA9IDEvNTQg4LmE4LiU4LmJIHPigLIgPSA1NCBjbSIsICLguYHguJzguYjguJnguIHguKPguK3guIfguYHguKrguIfguKrguLXguYDguKvguKXguLfguK3guIfguKLguK3guKHguYPguKvguYnguYHguKrguIfguKrguLXguYHguJTguIfguYHguKXguLDguYDguILguLXguKLguKfguJzguYjguLLguJkg4LmB4Lic4LmI4LiZ4LiB4Lij4Lit4LiH4LmB4Liq4LiH4Liq4Li14LiZ4LmJ4Liz4LmA4LiH4Li04LiZ4LmA4LiC4Li14Lii4Lin4Lii4Lit4Lih4LmD4Lir4LmJ4LmB4Liq4LiH4Liq4Li14LmA4LiC4Li14Lii4Lin4LmB4Lil4Liw4LiZ4LmJ4Liz4LmA4LiH4Li04LiZ4Lic4LmI4Liy4LiZIOC5geC4quC4h+C4l+C4teC5iOC4nOC5iOC4suC4meC5hOC4lOC5ieC4l+C4seC5ieC4h+C4quC4reC4h+C5geC4nOC5iOC4meC4hOC4t+C4reC4quC4teC5gOC4guC4teC4ouC4pyIsICLguYHguKrguIfguKrguLXguYDguKvguKXguLfguK3guIfguJvguKPguLDguIHguK3guJrguJTguYnguKfguKLguYHguKrguIfguKrguLXguYHguJTguIfguYHguKXguLDguYDguILguLXguKLguKcg4LmB4LiW4Lia4LmB4LiU4LiH4Liq4Liw4LiX4LmJ4Lit4LiZ4LmB4Liq4LiH4Liq4Li14LmB4LiU4LiH4LmA4Lir4LmH4LiZ4LmA4Lib4LmH4LiZ4LmB4LiU4LiHIOC5geC4luC4muC4guC4suC4p+C4quC4sOC4l+C5ieC4reC4meC4l+C4seC5ieC4h+C4quC4reC4h+C4quC4teC5gOC4q+C5h+C4meC5gOC4m+C5h+C4meC5gOC4q+C4peC4t+C4reC4hyDguYHguJbguJrguJnguYnguLPguYDguIfguLTguJnguJTguLnguJTguIHguKXguLfguJnguJfguLHguYnguIfguKrguK3guIfguKrguLXguYDguKvguYfguJnguYDguJvguYfguJnguJTguLMiLCAi4LmB4Liq4LiH4Liq4Li14LmB4LiU4LiHOiBzaW4gzrggPSBzaW4gNDXCsC/iiJoyID0gMS8yIOC5hOC4lOC5iSDOuCA9IDMwwrAgwrcg4LmB4Liq4LiH4Liq4Li14Lih4LmI4Lin4LiHOiBzaW4gzrggPSAwLjcxLzEuNSA9IDAuNDcg4LmE4LiU4LmJIM64ID0gMjjCsCDCtyDguJfguLPguKHguLjguKHguJXguYjguK3guIHguLHguJkgMzDCsCDiiJIgMjjCsCA9IDLCsCIsICLguIEg4LmB4Lil4LiwIOC4giDguJbguLnguIEg4Liq4LmI4Lin4LiZIOC4hCDguJzguLTguJQg4LmA4Lie4Lij4Liy4Liw4Lij4Li44LmJ4LiH4LmA4Lir4LmH4LiZ4LmE4LiU4LmJ4LmA4Lih4Li34LmI4Lit4Lic4Li54LmJ4Liq4Lix4LiH4LmA4LiB4LiV4Lir4Lix4LiZ4Lir4Lil4Lix4LiH4LmD4Lir4LmJ4LiU4Lin4LiH4Lit4Liy4LiX4Li04LiV4Lii4LmMIOC5guC4lOC4ouC4oeC4teC4peC4sOC4reC4reC4h+C4meC5ieC4s+C4reC4ouC4ueC5iOC4lOC5ieC4suC4meC4q+C4meC5ieC4siIsICLguIEg4LmB4Lil4LiwIOC4hCDguJbguLnguIEg4Liq4LmI4Lin4LiZIOC4giDguJzguLTguJQg4LmA4Lie4Lij4Liy4Liw4LiV4Lit4LiZ4LmA4Lii4LmH4LiZ4LmB4Liq4LiH4Lic4LmI4Liy4LiZ4Lia4Lij4Lij4Lii4Liy4LiB4Liy4Lio4LmA4Lib4LmH4LiZ4Lij4Liw4Lii4Liw4LiX4Liy4LiH4LmE4LiB4LilIOC5geC4quC4h+C4quC4teC4meC5ieC4s+C5gOC4h+C4tOC4meC4geC4o+C4sOC5gOC4iOC4tOC4h+C4reC4reC4geC5hOC4m+C4oeC4suC4gSDguIjguLbguIfguYDguKvguKXguLfguK3guYHguKrguIfguKrguLXguYHguJTguIfguKrguYnguKHguKHguLLguJbguLbguIfguJXguLIiLCAidiA9IGMvbiDguK3guLHguJXguKPguLLguKrguYjguKfguJkgPSAoYy8xLjUwKS8oYy8xLjYwKSA9IDEuNjAvMS41MCA9IDE2LzE1IOC5geC4quC4h+C4quC4teC5geC4lOC4h+C5gOC4lOC4tOC4meC4l+C4suC4h+C5g+C4meC5geC4geC5ieC4p+C5hOC4lOC5ieC5gOC4o+C5h+C4p+C4geC4p+C5iOC4suC5geC4quC4h+C4quC4teC4oeC5iOC4p+C4hyJdfQ==", "items": [{"s": "R", "k": "C", "t": "การสะท้อนสองครั้ง"}, {"s": "R", "k": "A", "t": "กระจกที่เห็นเต็มตัว"}, {"s": "R", "k": "A", "t": "ขนาดกระจกกับภาพของวัตถุไกล"}, {"s": "R", "k": "C", "t": "ภาพจากกระจกขนานสองบาน"}, {"s": "R", "k": "U", "t": "อัตราเร็วของภาพ"}, {"s": "R", "k": "C", "t": "การหมุนกระจกกับจุดแสงบนฉาก"}, {"s": "M", "k": "C", "t": "ระยะระหว่างวัตถุกับภาพ"}, {"s": "M", "k": "C", "t": "หารัศมีความโค้งของกระจกนูน"}, {"s": "M", "k": "C", "t": "สองตำแหน่งที่ให้ภาพขนาดเท่ากัน"}, {"s": "M", "k": "A", "t": "กราฟ 1/s′ กับ 1/s"}, {"s": "M", "k": "C", "t": "ภาพเลื่อนเมื่อวัตถุเลื่อน"}, {"s": "M", "k": "A", "t": "กระจกนูนกับกระจกเงาราบ"}, {"s": "F", "k": "C", "t": "แสงผ่านตัวกลางหลายชั้น"}, {"s": "F", "k": "C", "t": "เวลาที่แสงผ่านตัวกลาง"}, {"s": "F", "k": "C", "t": "มุมวิกฤตระหว่างตัวกลางสองชนิด"}, {"s": "F", "k": "U", "t": "ปริซึมสะท้อนกลับหมด"}, {"s": "F", "k": "C", "t": "ความลึกปรากฏผ่านของเหลวสองชั้น"}, {"s": "F", "k": "A", "t": "แผ่นทึบบังแสงจากใต้น้ำ"}, {"s": "L", "k": "A", "t": "เลื่อนเลนส์หาภาพชัดสองตำแหน่ง"}, {"s": "L", "k": "C", "t": "ขนาดภาพจากเลนส์เว้า"}, {"s": "L", "k": "C", "t": "ระบบเลนส์สองชิ้น"}, {"s": "L", "k": "C", "t": "ระยะน้อยที่สุดระหว่างวัตถุกับฉาก"}, {"s": "L", "k": "A", "t": "แว่นขยาย"}, {"s": "L", "k": "A", "t": "เลนส์นูนกับกระจกเงาราบ"}, {"s": "C", "k": "U", "t": "แผ่นกรองแสงสองแผ่น"}, {"s": "C", "k": "U", "t": "สีของวัตถุใต้แสงสี"}, {"s": "C", "k": "C", "t": "การกระจายของแสงในแก้ว"}, {"s": "C", "k": "U", "t": "รุ้งปฐมภูมิ"}, {"s": "C", "k": "U", "t": "การกระเจิงของแสง"}, {"s": "C", "k": "C", "t": "อัตราเร็วของแสงสีในแก้ว"}], "strands": {"R": ["การสะท้อนและกระจกเงาราบ", "กระจกเงาราบ", "#2e9e5b"], "M": ["กระจกโค้ง", "กระจกโค้ง", "#e8892b"], "F": ["การหักเห มุมวิกฤต และความลึกปรากฏ", "การหักเห", "#2f7fd6"], "L": ["เลนส์บาง", "เลนส์บาง", "#7a55c7"], "C": ["แสงสีและปรากฏการณ์ธรรมชาติ", "แสงสี", "#d6477f"]}, "skills": {"U": ["ความเข้าใจมโนทัศน์", "ความเข้าใจ", "#d9a514"], "C": ["การคำนวณแก้โจทย์", "การคำนวณ", "#1fa48a"], "A": ["การวิเคราะห์สถานการณ์", "การวิเคราะห์", "#3a86e0"]}, "levels": [[0, "เติมพื้นฐาน", "เริ่มจากนิยาม กฎ และลักษณะของภาพ", "ทบทวนกฎการสะท้อน กฎการหักเห และลักษณะของภาพจากกระจกและเลนส์ทีละหัวข้อ วาดแผนภาพรังสีด้วยตนเอง แล้วทำข้อที่ผิดในรายงานนี้ซ้ำโดยดูเฉลยประกอบ"], [30, "เสริมความเข้าใจ", "อธิบายเหตุผลของคำตอบให้ได้", "เลือกหัวข้อที่ได้คะแนนน้อยที่สุดก่อน ฝึกบอกเหตุผลว่าทำไมภาพจึงเป็นภาพจริงหรือภาพเสมือน ใหญ่ขึ้นหรือเล็กลง เปิดโปรแกรมเสมือนจริงตรวจคำทายของตนเอง"], [50, "ฝึกคำนวณให้แม่น", "เขียนค่าพร้อมเครื่องหมายทุกครั้ง", "มีพื้นฐานแล้ว ให้ฝึกโจทย์คำนวณเป็นขั้น เขียนค่า s s′ f พร้อมเครื่องหมาย เลือกสมการ แทนค่า แล้วอ่านเครื่องหมายของคำตอบ จับเวลาข้อละไม่เกิน 2 นาที"], [70, "พร้อมสอบ", "เก็บข้อที่ยังพลาดและฝึกโจทย์สถานการณ์", "ทบทวนเฉพาะข้อที่ผิด แล้วฝึกโจทย์ประยุกต์ที่ต้องแปลงสถานการณ์เป็นปริมาณทางแสงก่อนคำนวณ ตรวจคำตอบด้วยแผนภาพรังสี"], [85, "ท้าทายต่อยอด", "ลองโจทย์หลายขั้นและโจทย์แนวสอบเข้า", "ทำได้ดีมาก ลองโจทย์ระบบสองอุปกรณ์ โจทย์กราฟ 1/s′ กับ 1/s และโจทย์แนวสอบเข้ามหาวิทยาลัย และช่วยอธิบายให้เพื่อนฟังเพื่อทวนความเข้าใจ"]], "tips": {"U": "ฝึกอธิบายเหตุผลด้วยแผนภาพรังสี ทายผลก่อน แล้วตรวจด้วยโปรแกรมเสมือนจริง", "C": "เขียนค่าพร้อมเครื่องหมาย เลือกสมการ แทนค่า แล้วอ่านเครื่องหมายของคำตอบทุกข้อ", "A": "ฝึกโจทย์สถานการณ์ วาดรูป ระบุว่าเป็นกระจกหรือเลนส์ชนิดใด แล้วจึงคำนวณ"}}, IT=D.items, N=IT.length, SK=Object.keys(D.strands), KK=Object.keys(D.skills);
const SEC=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(D.x), c=>c.charCodeAt(0))));
const KEY=SEC.key.split('').map(Number), WHY=SEC.why;
const E=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const pct=(a,b)=> b ? 100*a/b : 0;
const f0=v=>v.toFixed(0), f1=v=>v.toFixed(1), f2=v=>v.toFixed(2);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const FULL={}, FULLS={};
KK.forEach(k=>{ FULL[k]=IT.filter(t=>t.k===k).length; }); SK.forEach(k=>{ FULLS[k]=IT.filter(t=>t.s===k).length; });

/* คำตอบครั้งแรก เก็บย่อเป็นเลข 2 ตัว ตัวละ 15 ข้อ (ฐาน 5 บวก 1) เพราะช่อง tries รับได้ไม่เกิน 40 คีย์ */
function pack(a, from){ let v=0; for(let i=14;i>=0;i--) v=v*5+(a[from+i]||0); return v+1; }
function unpack(f1v, f2v){
  const out=[]; [f1v,f2v].forEach(v=>{ let x=Math.max(0,Math.round(v||1)-1); for(let i=0;i<15;i++){ out.push(x%5); x=Math.floor(x/5); } });
  return out;
}
/* ตรวจคำตอบหนึ่งชุด */
function mark(r){
  r.ok=r.a.map((v,i)=> v===KEY[i] ? 1 : 0); r.score=r.ok.reduce((s,v)=>s+v,0);
  r.bs={}; SK.forEach(k=>{ r.bs[k]=r.ok.reduce((s,v,i)=>s+(IT[i].s===k?v:0),0); });
  r.bk={}; KK.forEach(k=>{ r.bk[k]=r.ok.reduce((s,v,i)=>s+(IT[i].k===k?v:0),0); });
  return r;
}
/* ค่าสถิติจากรายการ {score, room} */
function dist(list){
  const hist=new Array(N+1).fill(0), roomHist={};
  list.forEach(r=>{ const s=Math.max(0,Math.min(N,Math.round(r.score)||0)); hist[s]++; (roomHist[r.room]=roomHist[r.room]||new Array(N+1).fill(0))[s]++; });
  const n=list.length; if(!n) return {n:0, hist, roomHist};
  const sum=f=>hist.reduce((s,v,i)=>s+f(v,i),0), m=sum((v,i)=>v*i)/n, top=Math.max(...hist);
  return {n, mean:m, sd:Math.sqrt(sum((v,i)=>v*(i-m)*(i-m))/n), lo:hist.findIndex(v=>v>0), hi:N-hist.slice().reverse().findIndex(v=>v>0),
    mode:hist.indexOf(top), hist, roomHist};
}
/* อันดับ เปอร์เซ็นไทล์ ระดับ ของคะแนนหนึ่งค่าเทียบกับการกระจาย */
function place(r, st){
  const p=100*r.score/N; r.level=1; D.levels.forEach((L,i)=>{ if(p>=L[0]) r.level=i+1; });
  if(!st || !st.n){ r.rankAll=r.rankRoom=r.nRoom=0; r.pct=null; return r; }
  const above=h=>h.slice(r.score+1).reduce((s,v)=>s+v,0);
  r.rankAll=1+above(st.hist); r.pct=Math.round(100*st.hist.slice(0,r.score+1).reduce((s,v)=>s+v,0)/st.n);
  const rh=st.roomHist[r.room]; r.nRoom=rh?rh.reduce((s,v)=>s+v,0):0; r.rankRoom=rh?1+above(rh):0;
  return r;
}
/* ฝั่งครู: ตรวจทุกคนและคิดค่าสถิติเต็ม รวมรายข้อ รายหัวข้อ รายทักษะ */
function compute(rows){
  rows.forEach(mark);
  const st=dist(rows); if(!st.n) return st;
  st.item=IT.map((_,i)=>100*rows.reduce((s,r)=>s+r.ok[i],0)/rows.length);
  st.pick=IT.map((_,i)=>[0,1,2,3,4].map(c=>rows.filter(r=>(r.a[i]||0)===c).length));
  st.strand={}; SK.forEach(k=>{ st.strand[k]=mean(rows.map(r=>r.bs[k])); });
  st.skill={}; KK.forEach(k=>{ st.skill[k]=mean(rows.map(r=>r.bk[k])); });
  rows.forEach(r=>place(r,st));
  return st;
}

function badge(v,m){
  if(v>m+1e-9) return '<span class="bd up">▲ สูงกว่าค่าเฉลี่ย</span>';
  if(v<m-1e-9) return '<span class="bd dn">▼ ต่ำกว่าค่าเฉลี่ย</span>';
  return '<span class="bd eq">เท่ากับค่าเฉลี่ย</span>';
}
function barRows(defs, mine, avg, full){
  let o='<div class="axis"><span></span><div><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div><span></span></div>';
  Object.keys(defs).forEach(k=>{
    const col=defs[k][2], p=pct(mine[k],full[k]), pm=avg?pct(avg[k],full[k]):0;
    o+='<div class="br"><div><span class="chip" style="background:'+col+'">'+k+'</span>'+E(defs[k][0])+'</div>'+
      '<div><div class="tr"><i style="width:'+f1(p)+'%;background:'+col+'"></i><u style="left:'+f1(Math.min(p,90))+'%;color:'+col+'">'+f0(p)+'%</u></div>'+
      (avg?'<div class="tr"><i style="width:'+f1(pm)+'%;background:#b8c0c5"></i><u style="left:'+f1(Math.min(pm,90))+'%;color:#6b7b73">'+f0(pm)+'%</u></div>':'')+'</div>'+
      '<div class="rt">ได้ <b>'+mine[k]+'</b> / '+full[k]+(avg?'<br>เฉลี่ย '+f1(avg[k]):'')+'</div></div>';
  });
  return o;
}
const roomLab=r=> r.room==='ไม่ระบุ' ? 'ไม่ระบุห้อง' : 'ห้อง '+r.room;
function headSmall(r,title,num,note){
  return '<div class="top"></div><div class="srow" style="margin-top:1mm"><div><b style="color:#14532d;font-size:17pt">KP Science</b>'+
    ' &nbsp;|&nbsp; <b>แสงเชิงรังสี · '+E(D.grade)+'</b></div><div class="pill" style="margin:0"><span>'+E(r.name)+' · '+E(roomLab(r))+(r.no?' เลขที่ '+r.no:'')+'</span></div></div>'+
    '<h3><em>'+num+'</em>'+E(title)+(note?'<small>'+E(note)+'</small>':'')+'</h3>';
}

/* รายงานหนึ่งคน · st = ค่าสถิติเปรียบเทียบ (ไม่มีก็ได้) · opt.explain = แนบเฉลยและวิธีคิดของข้อที่ตอบผิด · opt.cmp = ชื่อของค่าเปรียบเทียบ */
function one(r, st, date, opt){
  opt=opt||{};
  const has=!!(st && st.n), x=v=>100*v/N, s=r.score;
  const wrong=IT.map((t,i)=>({t,i})).filter(z=>!r.ok[z.i]);
  const exPages=opt.explain ? Math.ceil(wrong.length/9) : 0, total=4+exPages;
  const foot=pg=>'<div class="foot"><span>'+E(D.title)+' · ปีการศึกษา 2569 · KP Science</span><span>หน้า '+pg+' / '+total+'</span></div>';
  const cmpName=opt.cmp||'ค่าเฉลี่ยระดับชั้น';
  let o='';
  // หน้า 1
  o+='<div class="page"><div class="top"></div>';
  o+='<div class="hd"><div class="brand"><b>KP Science</b><i>ฟิสิกส์ ครูโกเมน</i><div class="ring">แสง<br>เชิงรังสี</div>'+
    '<div class="yr">ปีการศึกษา 2569</div></div><div class="ttl"><h1>รายงานผลการประเมินรายบุคคล</h1>'+
    '<h2>'+E(D.title)+' · '+E(D.grade)+'</h2><div class="pill"><b>ชื่อ - นามสกุล</b><span>'+E(r.name)+'</span></div>'+
    '<div class="pills"><div class="pill"><b>ห้อง</b><span>'+(r.room==='ไม่ระบุ'?'ไม่ระบุ':'ม.'+E(r.room))+'</span></div><div class="pill"><b>เลขที่</b><span>'+(r.no||'ไม่ระบุ')+'</span></div></div>'+
    '<div class="pill"><b>วันที่สอบ</b><span>'+E(date)+'</span></div></div></div>';
  let ticks=''; for(let t=0;t<=N;t+=5) ticks+='<span class="tick" style="left:'+f1(x(t))+'%">'+t+'</span>';
  o+='<div class="card"><div class="srow"><div>คะแนนที่ได้<br><span class="big">'+s+'</span> / '+N+' คะแนน</div>'+
    '<div style="display:flex"><div class="box"><b>'+f0(pct(s,N))+'%</b><span>ร้อยละของคะแนน</span></div>'+
    '<div class="box"><b>'+s+'/'+N+'</b><span>ข้อที่ตอบถูก</span></div></div></div><div class="scale"><div class="ln"></div>';
  if(has){
    const lo=Math.max(0,st.mean-st.sd), hi=Math.min(N,st.mean+st.sd);
    o+='<div class="band" style="left:'+f1(x(lo))+'%;width:'+f1(x(hi-lo))+'%"></div>'+ticks+
      '<span class="dot" style="left:'+f1(x(st.lo))+'%"></span><span class="dot" style="left:'+f1(x(st.hi))+'%"></span>'+
      '<span class="dia" style="left:'+f1(x(st.mode))+'%"></span><div class="mean" style="left:'+f1(x(st.mean))+'%"></div>'+
      '<span class="lab" style="left:'+f1(Math.min(Math.max(x(st.mean),8),92))+'%;top:16mm;color:#44524b">เฉลี่ย '+f2(st.mean)+'</span>';
  } else o+=ticks;
  o+='<span class="me" style="left:'+f1(x(s))+'%"></span>'+
    '<span class="lab" style="left:'+f1(Math.min(Math.max(x(s),10),90))+'%;top:0;font-weight:bold;color:#14532d">คะแนนของฉัน '+s+'</span></div>';
  if(has){
    const lo=Math.max(0,st.mean-st.sd), hi=Math.min(N,st.mean+st.sd);
    o+='<div class="leg"><span>● คะแนนของฉัน</span><span>┊ '+E(cmpName)+'</span><span style="color:#7a55c7">◆ ฐานนิยม '+st.mode+'</span>'+
      '<span>● ต่ำสุด '+st.lo+' / สูงสุด '+st.hi+'</span><span style="color:#2e9e5b">▬ เฉลี่ย ± S.D. ('+f0(lo)+'–'+f0(hi)+' คะแนน)</span></div>'+
      '<div class="pc"><div class="box" style="margin:0"><b>'+r.pct+'</b><span>เปอร์เซ็นไทล์</span></div><div style="font-size:13.5pt">'+
      '<b>เปอร์เซ็นไทล์ที่ '+r.pct+'</b> หมายความว่าคะแนนของนักเรียนสูงกว่าหรือเท่ากับผู้เข้าสอบประมาณ '+r.pct+'%<br>'+
      'และมีผู้เข้าสอบที่ได้คะแนนสูงกว่านักเรียนประมาณ '+(100-r.pct)+'% (ผู้เข้าสอบ '+st.n+' คน)</div></div></div>';
    o+='<h3><em>1</em>อันดับของฉัน</h3><div class="g2"><div class="rk"><b>'+E(roomLab(r)).replace('ห้อง ','ห้อง ม.')+'</b><span>'+
      (r.nRoom?'อันดับที่<strong>'+r.rankRoom+'</strong>จาก '+r.nRoom+' คน':'ไม่มีข้อมูลห้อง')+'</span></div>'+
      '<div class="rk"><b>ระดับชั้น</b><span>อันดับที่<strong>'+r.rankAll+'</strong>จาก '+st.n+' คน</span></div></div>';
  } else {
    o+='<div class="leg"><span>● คะแนนของฉัน</span></div></div>'+
      '<h3><em>1</em>อันดับของฉัน</h3><div class="plan">ยังไม่มีข้อมูลคะแนนของเพื่อนให้เปรียบเทียบ เปิดหน้านี้อีกครั้งภายหลังเพื่อดูอันดับ</div>';
  }
  o+='<h3><em>2</em>ผลวิเคราะห์ตามหัวข้อ'+(has&&st.strand?'<small>เปรียบเทียบร้อยละของคะแนนกับ'+E(cmpName)+'</small>':'')+'</h3>'+
    '<div class="bars">'+barRows(D.strands, r.bs, has&&st.strand, FULLS)+'</div>'+
    (has&&opt.cmpNote?'<div class="cmpnote">'+E(opt.cmpNote)+'</div>':'')+foot(1)+'</div>';
  // หน้า 2
  o+='<div class="page">'+headSmall(r,'การตีความตามหัวข้อ',2);
  SK.forEach(k=>{
    const col=D.strands[k][2], F=FULLS[k], av=has&&st.strand;
    const w=wrong.filter(z=>z.t.s===k);
    const txt = w.length ? 'ควรทบทวนเรื่อง '+w.map(z=>E(z.t.t)+' (ข้อ '+(z.i+1)+')').join(' · ')
      : 'ตอบถูกครบทุกข้อของหัวข้อนี้ รักษาความแม่นยำไว้และลองโจทย์ที่ซับซ้อนขึ้น';
    o+='<div class="ic"><div class="h" style="color:'+col+'"><span class="chip" style="background:'+col+'">'+k+'</span>'+E(D.strands[k][0])+'</div>'+
      '<div class="s" style="background:'+col+'22"><span>คะแนนที่ได้ <b>'+r.bs[k]+'</b>/'+F+' ('+f0(pct(r.bs[k],F))+'%)'+
      (av?' &nbsp;|&nbsp; เฉลี่ย '+f1(st.strand[k])+' ('+f0(pct(st.strand[k],F))+'%)</span>'+badge(r.bs[k],st.strand[k]):'</span>')+'</div><p>'+txt+'</p></div>';
  });
  const todo=SK.slice().sort((a,b)=>r.bs[a]-r.bs[b]).filter(k=>r.bs[k]<FULLS[k]).slice(0,3);
  if(todo.length) o+='<div class="plan"><b>ลำดับการทบทวนก่อนสอบกลางภาคของฉัน</b><ol>'+todo.map(k=>'<li>'+E(D.strands[k][0])+' (ได้ '+r.bs[k]+'/'+FULLS[k]+')</li>').join('')+'</ol></div>';
  o+=foot(2)+'</div>';
  // หน้า 3
  o+='<div class="page">'+headSmall(r,'ผลวิเคราะห์ตามทักษะ',3,has&&st.skill?'เปรียบเทียบกับ'+cmpName:'');
  o+='<div class="bars">'+barRows(D.skills, r.bk, has&&st.skill, FULL)+'</div><div class="g2">';
  KK.forEach(k=>{
    const col=D.skills[k][2], F=FULL[k], av=has&&st.skill;
    o+='<div class="ic" style="margin:0"><div class="h" style="color:'+col+'">'+E(D.skills[k][0])+'</div>'+
      '<div class="s" style="background:'+col+'22"><span>ได้ <b>'+r.bk[k]+'</b>/'+F+' ('+f0(pct(r.bk[k],F))+'%)'+
      (av?' | เฉลี่ย '+f1(st.skill[k])+'</span>'+badge(r.bk[k],st.skill[k]):'</span>')+'</div><p>'+E(D.tips[k])+'</p></div>';
  });
  o+='</div><h3><em>4</em>ระดับความสามารถและแนวทางพัฒนา</h3><div class="steps">';
  D.levels.forEach((L,i)=>{ const n=i+1;
    o+='<div class="'+(n===r.level?'on':(n<r.level?'dn':''))+'" style="height:'+(50+10*n)+'%"><b>'+n+'</b>'+E(L[1])+'</div>'; });
  o+='</div>';
  const greens=['#9bd8b3','#63c08a','#35a568','#1d7f4c','#14532d'];
  D.levels.forEach((L,i)=>{ const n=i+1, hiP = n<D.levels.length ? D.levels[n][0]-1 : 100;
    o+='<div class="lv'+(n===r.level?' me':'')+'"><div class="a" style="background:'+greens[i]+'"><small>ระดับ '+n+' · '+L[0]+'–'+hiP+'%</small>'+E(L[1])+'</div>'+
      '<div class="b"><b>'+E(L[2])+'</b>'+E(L[3])+'</div></div>'; });
  o+=foot(3)+'</div>';
  // หน้า 4
  const itemCol=has&&st.item;
  o+='<div class="page">'+headSmall(r,'การวิเคราะห์รายข้อ',5);
  o+='<table class="it"><tr><th>ข้อ</th><th>หัวข้อ</th><th>ทักษะ</th><th>เนื้อหาที่ประเมิน</th><th>เฉลย</th><th>คำตอบของฉัน</th><th>ถูก/ผิด</th>'+(itemCol?'<th>% ผู้ตอบถูกทั้งระดับชั้น</th>':'')+'</tr>';
  let cur=null;
  IT.forEach((t,i)=>{
    if(t.s!==cur){ cur=t.s; const ns=IT.map((q,j)=>q.s===cur?j+1:0).filter(Boolean);
      o+='<tr class="sec"><td colspan="8">'+E(D.strands[cur][0])+' · ข้อ '+ns[0]+'–'+ns[ns.length-1]+' · ได้ '+r.bs[cur]+'/'+ns.length+' คะแนน</td></tr>'; }
    const ok=r.ok[i];
    o+='<tr><td>'+(i+1)+'</td><td><span class="chip" style="background:'+D.strands[t.s][2]+';margin:0">'+t.s+'</span></td>'+
      '<td><span class="chip" style="background:'+D.skills[t.k][2]+';margin:0">'+t.k+'</span></td><td class="l">'+E(t.t)+'</td><td>'+KEY[i]+'</td><td>'+(r.a[i]||'–')+'</td>'+
      '<td><span class="okc" style="background:'+(ok?'#2e9e5b':'#d9534f')+'">'+(ok?'✓':'✕')+'</span></td>'+
      (itemCol?'<td><span class="mini"><i style="width:'+f0(st.item[i])+'%"></i></span>'+f0(st.item[i])+'%</td>':'')+'</tr>';
  });
  o+='</table><div class="leg" style="margin-top:2mm">ทักษะ: '+KK.map(k=>'<span><span class="chip" style="background:'+D.skills[k][2]+'">'+k+'</span>'+E(D.skills[k][0])+'</span>').join(' ')+'</div>';
  o+=foot(4)+'</div>';
  // หน้าเฉลยและวิธีคิดของข้อที่ตอบผิด
  for(let p=0;p<exPages;p++){
    o+='<div class="page">'+headSmall(r,'เฉลยและวิธีคิดของข้อที่ตอบผิด',6,'ข้อที่ผิด '+wrong.length+' ข้อ');
    wrong.slice(p*9,p*9+9).forEach(z=>{
      o+='<div class="ex"><b>ข้อ '+(z.i+1)+' · '+E(z.t.t)+'</b> &nbsp; คำตอบของฉัน <span class="w">'+(r.a[z.i]||'ไม่ได้ตอบ')+'</span> &nbsp; เฉลย <span class="k">'+KEY[z.i]+'</span><br>'+E(WHY[z.i])+'</div>'; });
    o+=foot(5+p)+'</div>';
  }
  return o;
}
/* จอแคบกว่ากระดาษ A4 ให้ย่อทั้งหน้าลงพอดีจอ (เฉพาะหน้ารายงาน) ตอนพิมพ์ใช้ขนาดจริง */
function fit(){ const o=document.getElementById('out'); if(o && document.querySelector('.tool')) o.style.zoom=Math.min(1,(window.innerWidth-8)/794); }
window.addEventListener('resize',fit); window.addEventListener('DOMContentLoaded',fit);
return {D, N, IT, SK, KK, FULL, FULLS, KEY, E, f1, f2, pct, pack, unpack, mark, dist, place, compute, one};
})();

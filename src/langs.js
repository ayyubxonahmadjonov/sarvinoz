// [gap, til, kenglik, uzunlik]. Birinchi 14 tasi sekin, qolgani tez o'tadi, oxiri — o'zbekcha.
const HEAD=[
['愛してる','Yaponcha',35.7,139.7],['사랑해','Koreyscha',37.5,127],['我爱你','Xitoycha',39.9,116.4],
['मुझे तुमसे प्यार है','Hindcha',28.6,77.2],['دوستت دارم','Forscha',35.7,51.4],['أحبك','Arabcha',24.7,46.7],
['Я тебя люблю','Ruscha',55.7,37.6],['Seni seviyorum','Turkcha',39.9,32.8],['Ich liebe dich','Nemischa',52.5,13.4],
['Ti amo','Italyancha',41.9,12.5],['Je t’aime','Fransuzcha',48.8,2.3],['I love you','Inglizcha',51.5,-.1],
['Te quiero','Ispancha',40.4,-3.7],['Eu te amo','Portugalcha',-15.8,-47.9]];
const REST=[
['مجھے تم سے محبت ہے','Urducha',33.7,73],['আমি তোমাকে ভালোবাসি','Bengalcha',23.8,90.4],['ਮੈਨੂੰ ਤੇਰੇ ਨਾਲ ਪਿਆਰ ਹੈ','Panjobcha',31.6,74.9],
['હું તને પ્રેમ કરું છું','Gujarotcha',23,72.6],['माझं तुझ्यावर प्रेम आहे','Marathicha',19.1,72.9],['நான் உன்னை காதலிக்கிறேன்','Tamilcha',13.1,80.3],
['నేను నిన్ను ప్రేమిస్తున్నాను','Telugucha',17.4,78.5],['ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ','Kannadacha',13,77.6],['ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു','Malayalamcha',8.5,76.9],
['මම ඔයාට ආදරෙයි','Singalcha',6.9,79.9],['म तिमीलाई माया गर्छु','Nepalcha',27.7,85.3],['ฉันรักเธอ','Taycha',13.8,100.5],
['ຂ້ອຍຮັກເຈົ້າ','Laoscha',18,102.6],['ខ្ញុំស្រលាញ់អ្នក','Kxmercha',11.6,104.9],['ချစ်တယ်','Birmacha',16.8,96.2],
['Yêu em','Vyetnamcha',21,105.8],['Aku cinta kamu','Indonezcha',-6.2,106.8],['Saya sayang awak','Malaycha',3.1,101.7],
['Mahal kita','Tagalcha',14.6,121],['Aku tresna kowe','Yavacha',-7.8,110.4],['Gihigugma ko ikaw','Sebuancha',10.3,123.9],
['Би чамд хайртай','Mo‘g‘ulcha',47.9,106.9],['Мен сені жақсы көремін','Qozoqcha',51.1,71.4],['Мен сени сүйөм','Qirg‘izcha',42.9,74.6],
['Ман туро дӯст медорам','Tojikcha',38.6,68.8],['Men seni söýýärin','Turkmancha',37.9,58.4],['Men seni súyemen','Qoraqalpoqcha',42.5,59.6],
['مەن سېنى سۆيىمەن','Uyg‘urcha',43.8,87.6],['Mən səni sevirəm','Ozarbayjoncha',40.4,49.9],['Мин сине яратам','Tatarcha',55.8,49.1],
['Мин һине яратам','Boshqirdcha',54.7,56],['მიყვარხარ','Gruzincha',41.7,44.8],['Ես քեզ սիրում եմ','Armancha',40.2,44.5],
['Я тебе кохаю','Ukraincha',50.4,30.5],['Я цябе кахаю','Belaruscha',53.9,27.6],['Kocham cię','Polyakcha',52.2,21],
['Miluji tě','Chexcha',50.1,14.4],['Ľúbim ťa','Slovakcha',48.1,17.1],['Ljubim te','Slovencha',46.1,14.5],
['Volim te','Xorvatcha',45.8,16],['Волим те','Serbcha',44.8,20.5],['Обичам те','Bolgarcha',42.7,23.3],
['Те сакам','Makedoncha',42,21.4],['Te iubesc','Rumincha',44.4,26.1],['Szeretlek','Vengercha',47.5,19],
['Σ’ αγαπώ','Yunoncha',38,23.7],['Të dua','Albancha',41.3,19.8],['Aš tave myliu','Litvacha',54.7,25.3],
['Es tevi mīlu','Latishcha',56.9,24.1],['Ma armastan sind','Estoncha',59.4,24.7],['Minä rakastan sinua','Fincha',60.2,24.9],
['Jag älskar dig','Shvedcha',59.3,18],['Jeg elsker deg','Norvegcha',59.9,10.7],['Jeg elsker dig','Datcha',55.7,12.6],
['Ég elska þig','Islandcha',64.1,-21.9],['Ik hou van jou','Gollandcha',52.4,4.9],['Is breá liom tú','Irlandcha',53.3,-6.3],
['Tha gaol agam ort','Shotlandcha',57.5,-4.2],['Rwy’n dy garu di','Uelscha',51.5,-3.2],['Maite zaitut','Baskcha',43.3,-2],
['T’estimo','Katalancha',41.4,2.2],['Quérote','Galischa',42.9,-8.5],['Inħobbok','Maltacha',35.9,14.5],
['Ez ji te hez dikim','Kurdcha',37.9,40.2],['Nakupenda','Suaxilicha',-6.8,39.3],['እወድሻለሁ','Amxarcha',9,38.7],
['Waan ku jeclahay','Somalicha',2,45.3],['Ina son ki','Xausacha',12,8.5],['Mo nífẹ̀ẹ́ rẹ','Yorubacha',7.4,3.9],
['A hụrụ m gị n’anya','Igbocha',6.5,7.5],['Ngiyakuthanda','Zulucha',-29.9,31],['Ndiyakuthanda','Xosacha',-33,27.9],
['Ndinokuda','Shonacha',-17.8,31],['Ek is lief vir jou','Afrikaanscha',-33.9,18.4],['Tiako ianao','Malagasicha',-18.9,47.5],
['Ndagukunda','Ruandacha',-1.9,30],['Nalingi yo','Lingalacha',-4.3,15.3],['Me dɔ wo','Tvicha',5.6,-.2],
['Aloha wau iā ʻoe','Gavaycha',21.3,-157.9],['Ou te alofa ia te oe','Samoacha',-13.8,-171.8],['Rohayhu','Guaranicha',-25.3,-57.6],
['Munakuyki','Kechuacha',-13.5,-72],['Mwen renmen w','Gaiticha',18.5,-72.3],['Asavakkit','Grenlandcha',64.2,-51.7],
['Ayóó ánííníshní','Navaxocha',36,-109]];
REST.sort((a,b)=>((b[3]+48+720)%360||360)-((a[3]+48+720)%360||360));
const LANGS=[...HEAD,...REST,['Men seni sevaman','O‘zbekcha',41.3,69.2]];

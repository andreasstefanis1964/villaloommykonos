const stayIndex=defaults.indexOf(current)
const mykonos=stayIndex<2
const localPoints=mykonos?[
 [['Little Venice|Μικρή Βενετία',37.445862,25.326431],['Windmills|Ανεμόμυλοι',37.444599,25.325605],['Panagia Paraportiani|Παναγία Παραπορτιανή',37.447104,25.325716],['Archaeological Museum|Αρχαιολογικό Μουσείο',37.450145,25.329408]],
 [['Ornos|Ορνός',37.422412,25.323355],['Korfos|Κόρφος',37.426563,25.321816],['Megali Ammos|Μεγάλη Άμμος',37.438949,25.326313],['Agia Anna|Αγία Άννα',37.448855,25.329809],['Psarou|Ψαρού',37.415367,25.337637]],
 [['Casa di Giorgio',37.445555,25.326731],['Fato a Mano',37.446003,25.327437],['Kuzina',37.422816,25.323059],['Porto Ornos',37.422912,25.32397],['Kostantis',37.422735,25.322561]],
 [['Myammos Lounge Bar',37.422738,25.32302],['The Garden',37.44007,25.328605],['Caprice of Mykonos',37.44585,25.326334],['Lola Bar',37.446062,25.326814]]
]:[
 [['Acropolis Museum|Μουσείο Ακρόπολης',37.968523,23.728488],['Parthenon|Παρθενώνας',37.971503,23.726618],['Panathenaic Stadium|Παναθηναϊκό Στάδιο',37.968338,23.740963],['Museum of Cycladic Art|Μουσείο Κυκλαδικής Τέχνης',37.97571,23.742307],['Temple of Olympian Zeus|Ναός Ολυμπίου Διός',37.969369,23.733094]],
 [['Flisvos|Φλοίσβος',37.925269,23.690896],['Batis|Μπάτης',37.921498,23.695361],['Edem|Έδεμ',37.919387,23.69829],['Alimos|Άλιμος',37.90912,23.712393]],
 [['Akra|Άκρα',37.971882,23.745044],['Mavro Provato|Μαύρο Πρόβατο',37.971475,23.744979],['The Vegan Vandal',37.971947,23.745531],['Sfika|Σφήκα',37.96607,23.726241],['Tuk Tuk Thai Street Food',37.96605,23.72563],['Gargaretta',37.968212,23.727045]],
 [['Pink Freud',37.970659,23.746739],['Small 8',37.970696,23.746911],['Drupes and Drips',37.967803,23.726869],['Tiki Bar Athens',37.966915,23.729012],['Hops',37.96537,23.726229]]
]
const guestNotes=[
 [10,35,['The rooftop terrace was a favourite spot after exploring Chora.','Η ταράτσα ξεχώρισε ως σημείο ξεκούρασης μετά τις βόλτες στη Χώρα.'],['Guests liked having space to spread out in a spotless house close to the shops.','Οι επισκέπτες εκτίμησαν την καθαριότητα και την άνεση ενός ευρύχωρου σπιτιού κοντά στα καταστήματα.']],
 [9.9,22,['Guests could walk to breakfast by the beach and catch a bus into town nearby.','Οι επισκέπτες πήγαιναν με τα πόδια για πρωινό στην παραλία και έπαιρναν το λεωφορείο για τη Χώρα από κοντινή στάση.'],['The comfortable beds and the quick replies from the host stood out.','Ξεχώρισαν τα άνετα κρεβάτια και η άμεση ανταπόκριση του οικοδεσπότη.']],
 [9.8,31,['Guests enjoyed a quiet night just a short walk from the restaurants of Pangrati.','Οι επισκέπτες εκτίμησαν την ησυχία το βράδυ, λίγα βήματα από τα εστιατόρια του Παγκρατίου.'],['Travellers mentioned the well-equipped kitchen, easy check-in and useful tips from the hosts.','Οι ταξιδιώτες ξεχώρισαν την εξοπλισμένη κουζίνα, την εύκολη άφιξη και τις προτάσεις των οικοδεσποτών.']],
 [9.9,45,['Families appreciated the layout, cleanliness and comfort of the apartment.','Οικογένειες εκτίμησαν τη διαρρύθμιση, την καθαριότητα και την άνεση του διαμερίσματος.'],['Visitors highlighted the personal welcome and clear communication before arrival.','Οι επισκέπτες ανέφεραν τη ζεστή υποδοχή και την καλή επικοινωνία πριν από την άφιξη.']]
]
const amenities=[
 ['Free Wi-Fi','Δωρεάν Wi-Fi','M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M11 20h2'],
 ['Air conditioning','Κλιματισμός','M12 1v22M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4M18 19l-1-4 4-2'],
 ['Kitchen','Κουζίνα','M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-5 3-4 11h4'],
 ['Washing machine','Πλυντήριο ρούχων','M4 2h16v20H4zM4 7h16M7 4h3M17 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0M7 14q3-2 5 0t5 0'],
 ['Balcony','Μπαλκόνι','M5 12V3h14v9M12 3v10M2 13h20M3 21h18M5 13v8M10 13v8M15 13v8M19 13v8'],
 ['Coffee machine','Καφετιέρα','M3 8h14v6q0 5-7 5t-7-5zM17 9q9 0 1 6M2 22h18M7 6V2M12 6V2'],
 ['Terrace','Βεράντα','M2 11Q12-6 22 11zM12 11v10M6 21h12'],
 ['TV','Τηλεόραση','M2 4h20v14H2zM12 18v3M7 21h10'],
 ['Free off-site parking','Δωρεάν στάθμευση εκτός καταλύματος','M2 2h20v20H2zM9 18V6h4a4 4 0 0 1 0 8H9'],
 ['Garden view','Θέα στον κήπο','M12 22V12M12 17Q0 17 3 6q9 1 9 11M12 13Q11 4 21 2q2 11-9 11'],
 ['Microwave','Φούρνος μικροκυμάτων','M2 5h20v14H2zM16 5v14M18 9h2M18 13h2M5 12q2-3 4 0t4 0'],
 ['Two bathrooms','Δύο μπάνια','M2 12h20q0 8-6 8H8q-6 0-6-8M5 12V5q2-5 6 0M8 7l5-4M7 20v2M17 20v2']
]
function distance([,lat,lon]){
 const [a,b]=coords[stayIndex],r=Math.PI/180
 return 12742000*Math.asin(Math.sqrt(Math.sin((lat-a)*r/2)**2+Math.cos(lat*r)*Math.cos(a*r)*Math.sin((lon-b)*r/2)**2))
}
let nearby=[],homeMarker
function category(n){
 document.querySelectorAll('.categories button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 nearby=localPoints[n].map(p=>{
 const [en,el]=p[0].split('|'),d=distance(p)
 return {name:t(en,el||en),d,point:p.slice(1),label:d<1000?Math.round(d/10)*10+t(' m',' μ.'): (d/1000).toLocaleString(gr?'el-GR':'en',{maximumFractionDigits:1})+t(' km',' χλμ.'),url:'https://www.google.com/maps/dir/?api=1&origin='+coords[stayIndex].join(',')+'&destination='+p.slice(1).join(',')}
 }).sort((a,b)=>a.d-b.d)
 $('.maplist').innerHTML=nearby.map((p,i)=>'<button onclick="focusPoint('+i+')"><strong>'+(i+1)+'</strong><span>'+p.name+'</span><small>'+p.label+'</small></button>').join('')
 if(!map)return
 markers.forEach(m=>m.remove())
 markers=nearby.map((p,i)=>L.marker(p.point,{title:p.name,icon:L.divIcon({className:'loom-pin',html:String(i+1),iconSize:[36,36]})}).addTo(map).bindPopup('<b>'+p.name+'</b> · '+p.label+'<a href="'+p.url+'" target="_blank" rel="noopener">'+t('Directions','Οδηγίες διαδρομής')+' ↗</a>').on('click',()=>focusPoint(i)))
 map.fitBounds([coords[stayIndex],...nearby.map(p=>p.point)],{padding:[44,45],maxZoom:17,animate:false})
}
function focusPoint(i){
 if(!map)return window.open(nearby[i].url,'_blank','noopener')
 map.setView(nearby[i].point,17,{animate:false})
 markers[i].openPopup()
 document.querySelectorAll('.maplist button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 if(innerWidth<850)$('#map').scrollIntoView({block:'center'})
}
function guide(){
 const [rating,total,a,b]=guestNotes[stayIndex]
 const items=[[0,1,2,3,4,5,6,7,11],[0,1,2,3,4,7,8,9],[0,1,2,3,4,5,7,10],[0,1,2,3,4,7,10,11]][stayIndex]
 $('main').insertAdjacentHTML('beforeend','<section id="amenities" class="extra"><h2>'+t('Amenities','Παροχές')+'</h2><div class="amenities">'+items.map(i=>{const [en,el,d]=amenities[i];return '<div><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'+t(en,el)+'</div>'}).join('')+'</div></section><section id="nearby" class="extra local"><h2>'+t('Explore nearby','Στη γύρω περιοχή')+'</h2><div class="filters categories">'+t(['Sights','Beaches','Restaurants','Bars'],['Αξιοθέατα','Παραλίες','Εστιατόρια','Μπαρ']).map((v,i)=>'<button onclick="category('+i+')">'+v+'</button>').join('')+'</div><p>'+t('Approximate straight-line distances from ','Αποστάσεις κατά προσέγγιση σε ευθεία γραμμή από το ')+esc(current.name)+'.</p><div class="atlas"><div class="maplist"></div><div id="map"></div></div></section><section id="reviews" class="extra"><h2>'+t('Guest reviews','Κριτικές επισκεπτών')+'</h2><div class="reviews"><div><strong>'+rating.toLocaleString(gr?'el-GR':'en')+' / 10</strong><p>'+total+t(' reviews',' κριτικές')+' · Booking.com</p></div><p>'+t(...a)+'</p><p>'+t(...b)+'</p></div><small>'+t('Summaries of guest feedback on Booking.com. Rating and review count recorded in December 2026.','Περιλήψεις σχολίων από την Booking.com. Η βαθμολογία και το πλήθος κριτικών καταγράφηκαν τον Δεκέμβριο 2026.')+'</small></section>')
 category(0)
}

async function weather(){
 const city=mykonos?t('Mykonos','Μύκονος'):t('Athens','Αθήνα')
 $('.mast').insertAdjacentHTML('afterbegin','<div class="forecast"><a href="https://www.yr.no/en/forecast/daily-table/'+coords[stayIndex].join(',')+'" target="_blank" rel="noopener">'+city+' · '+t('Weather forecast','Πρόγνωση καιρού')+' ↗</a></div>')
 try{
 const res=await fetch('/weather/'+stayIndex)
 if(!res.ok)return
 const series=await res.json()
 const describe=s=>s.includes('thunder')?'⛈':s.includes('rain')?'🌧':s.includes('snow')?'❄':s.includes('fog')?'🌫':s.includes('partly')?'⛅':s.includes('cloud')?'☁':s.includes('night')?'☾':'☀'
 const label=x=>describe(x.symbol)+' '+x.temp+'°C'
 $('.forecast').innerHTML='<button>'+city+' &nbsp; '+label(series[0])+' &nbsp;⌄</button>'
 $('.forecast button').onclick=()=>popup('<h2>'+city+'</h2>'+series.filter((_,i)=>!(i%2)).map(x=>'<p>'+new Date(x.time).toLocaleTimeString('el-GR',{timeZone:'Europe/Athens',hour:'2-digit',minute:'2-digit'})+' &nbsp; '+label(x)+'</p>').join('')+'<small>'+t('Local forecast','Τοπική πρόγνωση')+' · <a href="https://www.met.no/en" target="_blank">MET Norway</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a></small>')
 }catch{}
}
function directions(){
 const villa=stayIndex===0,city=stayIndex===2
 const stops=city?t('Get off at Evangelismos and walk towards Chironos 2 in Pangrati.','Κατεβείτε στον Ευαγγελισμό και συνεχίστε με τα πόδια προς τη Χείρωνος 2 στο Παγκράτι.'):t('At Syntagma, change to Line 2 towards Elliniko. Get off at Acropoli and walk to 10 Parthenonos Street.','Στο Σύνταγμα αλλάξτε στη Γραμμή 2 προς Ελληνικό. Κατεβείτε στην Ακρόπολη και περπατήστε ως την Παρθενώνος 10.')
 const airport=mykonos?'Mykonos International Airport JMK':'Athens International Airport ATH'
 const port=mykonos?'Mykonos New Port Tourlos':'Piraeus Metro Station Greece'
 const point=coords[stayIndex].join(',')
 const drive=villa?'Fabrika bus station Mykonos':point
 const mapUrl=(start,mode,dest=point)=>'https://www.google.com/maps/dir/?'+new URLSearchParams({api:1,...(start?{origin:start}:{}),destination:dest,travelmode:mode})
 const flight=mykonos?(villa?t('From Mykonos Airport (JMK), take a taxi or the bus to Fabrika when running. Walk from there through Chora to 31 Mitropoleos Street.','Από το αεροδρόμιο Μυκόνου (JMK) πάρτε ταξί ή το λεωφορείο για τη Φάμπρικα, εφόσον εκτελείται δρομολόγιο. Από εκεί περπατήστε στα στενά της Χώρας μέχρι τη Μητροπόλεως 31.'):t('At Mykonos Airport (JMK), take a taxi outside Arrivals to Ornos. Show the driver the property pin near Ornos Beach.','Στο αεροδρόμιο Μυκόνου (JMK) θα βρείτε ταξί έξω από τις Αφίξεις. Ζητήστε τον Ορνό και δείξτε στον οδηγό το σημείο του καταλύματος κοντά στην παραλία.')):t('From Athens Airport (ATH), take Metro Line 3 towards Dimotiko Theatro. ','Από το αεροδρόμιο Αθηνών (ATH) πάρτε τη Γραμμή 3 του μετρό προς Δημοτικό Θέατρο. ')+stops
 const boat=mykonos?t('Check sailings from Rafina or Piraeus to Mykonos for your dates. ','Ελέγξτε τα δρομολόγια από Ραφήνα ή Πειραιά προς Μύκονο για τις ημερομηνίες σας. ')+(villa?t('From the New Port at Tourlos, take a taxi to Fabrika and continue on foot to the villa.','Από το Νέο Λιμάνι στον Τούρλο πάρτε ταξί ως τη Φάμπρικα και συνεχίστε με τα πόδια μέχρι τη βίλα.'):t('From the New Port at Tourlos, take a taxi or arrange a transfer directly to Ornos.','Από το Νέο Λιμάνι στον Τούρλο πάρτε ταξί ή κανονίστε μεταφορά απευθείας στον Ορνό.')):t('Arriving by ferry at Piraeus, make your way from your arrival gate to Piraeus metro station. Take Line 3 towards Doukissis Plakentias or the airport. ','Από την πύλη άφιξης του πλοίου πηγαίνετε στον σταθμό Πειραιάς. Πάρτε τη Γραμμή 3 προς Δουκίσσης Πλακεντίας ή Αεροδρόμιο. ')+stops
 const road=mykonos?t('Driving from the mainland? Book a vehicle space on the ferry before heading to your departure port. ','Αν έρχεστε με το αυτοκίνητό σας από την ηπειρωτική Ελλάδα, κλείστε θέση για το όχημα στο πλοίο πριν ξεκινήσετε για το λιμάνι. ')+(villa?t('On the island, head towards Fabrika, park outside the pedestrian lanes and walk the last stretch.','Στο νησί κινηθείτε προς τη Φάμπρικα, σταθμεύστε έξω από τους πεζόδρομους και συνεχίστε με τα πόδια.'):t('On the island, follow signs for Ornos and use the map pin for the last turn.','Στο νησί ακολουθήστε τις πινακίδες προς Ορνό και χρησιμοποιήστε το στίγμα του χάρτη για την τελευταία στροφή.')):city?t('Drive towards Pangrati and set your destination to Chironos 2, Athens. Contact us in advance if you need paid parking.','Κατευθυνθείτε προς Παγκράτι με προορισμό Χείρωνος 2, Αθήνα. Αν χρειάζεστε θέση στάθμευσης με χρέωση, επικοινωνήστε μαζί μας πριν από την άφιξη.'):t('Head towards Koukaki and set your destination to Parthenonos 10, Athens. Allow time to find parking near the apartment.','Κατευθυνθείτε προς Κουκάκι με προορισμό Παρθενώνος 10, Αθήνα. Υπολογίστε χρόνο για την αναζήτηση θέσης στάθμευσης στη γειτονιά.')
 const titles=t(['By air','By ferry','By road'],['Αεροπορικώς','Ακτοπλοϊκώς','Οδικώς'])
 const paths=['M2 14l8-5V4q2-5 4 0v5l8 5v2l-8-2v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 2z','M5 18l-3-7 10-3 10 3-3 7M5 10V5h14v5M10 5V2h4v3M12 8v9M2 20q3 3 5 0 3 3 5 0 3 3 5 0 3 3 5 0','M3 11l3-7h12l3 7v8H3zM3 11h18M6 14h2m8 0h2M5 19v3M19 19v3']
 const links=[mapUrl(airport,mykonos?'driving':'transit',drive),mapUrl(port,mykonos?'driving':'transit',drive),mapUrl('','driving',drive)]
 const out=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+title+' ↗</a>'
 const schedule=mykonos?out('https://mykonosbus.com/bus-timetables/',t('Mykonos buses','ΚΤΕΛ Μυκόνου'))+out(t('https://fastferries.com.gr/en/routes/','https://fastferries.com.gr/dromologia/'),t('Ferry schedules','Δρομολόγια πλοίων')):out('https://www.stasy.gr/en/timetables/line-3-2/',t('Metro Line 3','Μετρό · Γραμμή 3'))+out('https://www.aia.gr/en/traveller/transportation-airport/public-transportation-airport',t('Airport transport','Συγκοινωνίες αεροδρομίου'))
 $('.local').insertAdjacentHTML('beforebegin','<section class="extra" id="arrival"><h2>'+t('Getting here','Πώς θα έρθετε')+'</h2><div class="routes">'+[flight,boat,road].map((p,i)=>'<div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg><h3>'+titles[i]+'</h3><p>'+p+'</p>'+out(links[i],villa?t('Route to Fabrika','Διαδρομή ως τη Φάμπρικα'):t('View route','Δείτε τη διαδρομή'))+'</div>').join('')+'</div><div class="schedules">'+(villa?out(mapUrl(drive,'walking'),t('Walk from Fabrika','Πεζή από τη Φάμπρικα')):'')+schedule+'</div></section>')
}

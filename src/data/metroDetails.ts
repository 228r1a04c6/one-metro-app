import { LineId } from '@/data/metroData';

export type AppLanguage = 'en' | 'te' | 'hi' | 'ur';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'EN',
  te: 'తెలుగు',
  hi: 'हिंदी',
  ur: 'اردو',
};

export interface StationMeta {
  lat: number;
  lng: number;
  te: string;
  hi: string;
  ur: string;
  landmark: string;
  parking: boolean;
  elevator: boolean;
  platforms: string;
}

// Accurate Hyderabad Metro station GPS coordinates, multilingual names, and amenities
export const STATION_META: Record<string, StationMeta> = {
  // Red Line (27)
  'Miyapur': { lat: 17.4966, lng: 78.3728, te: 'మియాపూర్', hi: 'मियापुर', ur: 'میاں پور', landmark: 'Miyapur Bus Depot & Allwyn X Roads', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Terminal' },
  'JNTU College': { lat: 17.4987, lng: 78.3888, te: 'జేఎన్‌టీయూ కాలేజ్', hi: 'जेएनटीयू कॉलेज', ur: 'جے این ٹی یو کالج', landmark: 'JNTUH Campus & Nexus Mall', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'KPHB Colony': { lat: 17.4938, lng: 78.4017, te: 'కేపీహెచ్‌బీ కాలనీ', hi: 'केपीएचबी कॉलोनी', ur: 'کے پی ایچ بی کالونی', landmark: 'KPHB Phase 1 & Shopping Hub', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Kukatpally': { lat: 17.4851, lng: 78.4116, te: 'కూకట్‌పల్లి', hi: 'कूकटपल्ली', ur: 'کوکٹ پلی', landmark: 'Kukatpally Y Junction & BJP Office', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Dr. B. R. Ambedkar Balanagar': { lat: 17.4762, lng: 78.4216, te: 'డా. బి.ఆర్. అంబేద్కర్ బాలానగర్', hi: 'डॉ. बी.आर. अंबेडकर बालानगर', ur: 'ڈاکٹر بی آر امبیڈکر بالانگر', landmark: 'Balanagar Industrial Estate', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Moosapet': { lat: 17.4706, lng: 78.4267, te: 'మూసాపేట్', hi: 'मूसापेट', ur: 'موساپيٹ', landmark: 'Moosapet X Roads & Goods Shed', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Bharat Nagar': { lat: 17.4644, lng: 78.4316, te: 'భరత్ నగర్', hi: 'भरत नगर', ur: 'بھرت نگر', landmark: 'Bharat Nagar MMTS Railway Station', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Erragadda': { lat: 17.4567, lng: 78.4352, te: 'ఎర్రగడ్డ', hi: 'एर्रागड्डा', ur: 'ایراگڈا', landmark: 'Rythu Bazaar & Chest Hospital', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'ESI Hospital': { lat: 17.4488, lng: 78.4379, te: 'ఈఎస్ఐ హాస్పిటల్', hi: 'ईएसआई हॉस्पिटल', ur: 'ای ایس آئی ہسپتال', landmark: 'ESIC Medical College & Hospital', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'S.R. Nagar': { lat: 17.4426, lng: 78.4423, te: 'ఎస్.ఆర్. నగర్', hi: 'एस.आर. नगर', ur: 'ایس آر نگر', landmark: 'Sanjeeva Reddy Nagar & Umesh Chandra Statue', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Ameerpet': { lat: 17.4357, lng: 78.4446, te: 'అమీర్‌పేట్', hi: 'अमीरपेट', ur: 'امیرپیٹ', landmark: 'Red ↔ Blue Interchange Hub & Sarathi Studios', parking: true, elevator: true, platforms: 'L1 Red Line · L2 Blue Line' },
  'Punjagutta': { lat: 17.4285, lng: 78.4508, te: 'పంజగుట్ట', hi: 'पंजगुट्टा', ur: 'پنجہ گٹہ', landmark: 'Galleria Mall & NIMS Hospital', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Irrum Manzil': { lat: 17.4202, lng: 78.4566, te: 'ఇర్రంమంజిల్', hi: 'इर्रम मंज़िल', ur: 'ارم منزل', landmark: 'Next Galleria Mall & Road Transport Office', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Khairatabad': { lat: 17.4106, lng: 78.4606, te: 'ఖైరతాబాద్', hi: 'खैरताबाद', ur: 'خیرت آباد', landmark: 'Khairatabad MMTS & RTA Central', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Lakdi-ka-pul': { lat: 17.4046, lng: 78.4628, te: 'లక్డీకాపూల్', hi: 'लकड़ी का पुल', ur: 'لکڑی کا پل', landmark: 'Lakdi-ka-pul MMTS & Niloufer Hospital', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Assembly': { lat: 17.3976, lng: 78.4688, te: 'అసెంబ్లీ', hi: 'असेंबली', ur: 'اسمبلی', landmark: 'Telangana Legislative Assembly & Public Gardens', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Nampally': { lat: 17.3919, lng: 78.4673, te: 'నాంపల్లి', hi: 'नामपल्ली', ur: 'نامپلی', landmark: 'Hyderabad Deccan (Nampally) Railway Station', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Gandhi Bhavan': { lat: 17.3863, lng: 78.4734, te: 'గాంధీ భవన్', hi: 'गांधी भवन', ur: 'گاندھی بھون', landmark: 'MJ Market & Nampally Exhibition Grounds', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Osmania Medical College': { lat: 17.3822, lng: 78.4814, te: 'ఉస్మానియా మెడికల్ కాలేజ్', hi: 'उस्मानिया मेडिकल कॉलेज', ur: 'عثمانیہ میڈیکل کالج', landmark: 'Koti Women’s College & Osmania Hospital', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'MG Bus Station': { lat: 17.3782, lng: 78.4801, te: 'ఎం.జి. బస్ స్టేషన్', hi: 'एम.जी. बस स्टेशन', ur: 'ایم جی بس اسٹیشن', landmark: 'Imlibun Inter-State Bus Terminal · Red ↔ Green', parking: true, elevator: true, platforms: 'L1 Red Line · L2 Green Line' },
  'Malakpet': { lat: 17.3772, lng: 78.4943, te: 'మలక్‌పేట్', hi: 'मलकपेट', ur: 'ملک پیٹ', landmark: 'Malakpet MMTS & Race Course', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'New Market': { lat: 17.3736, lng: 78.5034, te: 'న్యూ మార్కెట్', hi: 'न्यू मार्केट', ur: 'نیو مارکیٹ', landmark: 'New Market & Yashoda Hospital Malakpet', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Musarambagh': { lat: 17.3711, lng: 78.5122, te: 'ముసారంబాగ్', hi: 'मुसारामबाग', ur: 'مسارم باغ', landmark: 'TV Tower & Moosarambagh Bridge', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Dilsukhnagar': { lat: 17.3687, lng: 78.5245, te: 'దిల్‌సుఖ్‌నగర్', hi: 'दिलसुखनगर', ur: 'دل سکھ نگر', landmark: 'Dilsukhnagar Bus Stand & Commercial Hub', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Chaitanyapuri': { lat: 17.3679, lng: 78.5356, te: 'చైతన్యపురి', hi: 'चैतन्यपुरी', ur: 'چیتنیہ پوری', landmark: 'Chaitanyapuri X Roads', parking: false, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'Victoria Memorial': { lat: 17.3612, lng: 78.5441, te: 'విక్టోరియా మెమోరియల్', hi: 'विक्टोरिया मेमोरियल', ur: 'وکٹوریہ میموریل', landmark: 'Saroornagar Lake & Kothapet Fruit Market', parking: true, elevator: true, platforms: 'P1 LB Nagar · P2 Miyapur' },
  'L B Nagar': { lat: 17.3497, lng: 78.5479, te: 'ఎల్.బి. నగర్', hi: 'एल.बी. नगर', ur: 'ایل بی نگر', landmark: 'L B Nagar Ring Road & Bus Terminal', parking: true, elevator: true, platforms: 'P1 Terminal · P2 Miyapur' },

  // Blue Line (22 additional + Ameerpet)
  'Raidurg': { lat: 17.4422, lng: 78.3774, te: 'రాయదుర్గ్', hi: 'रायदुर्ग', ur: 'رائے درگ', landmark: 'Mindspace IT Park & Biodiversity Junction', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Terminal' },
  'HITEC City': { lat: 17.4488, lng: 78.3832, te: 'హైటెక్ సిటీ', hi: 'हाईटेक सिटी', ur: 'ہائی ٹیک سٹی', landmark: 'Cyber Towers & Shilparamam', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Durgam Cheruvu': { lat: 17.4429, lng: 78.3886, te: 'దుర్గం చెరువు', hi: 'दुर्गम चेरुवु', ur: 'درگم چیروو', landmark: 'Cable Bridge & Inorbit Approach', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Madhapur': { lat: 17.4375, lng: 78.3982, te: 'మాదాపూర్', hi: 'माधापुर', ur: 'مادھا پور', landmark: 'Madhapur Main Road & Hitech Theatre', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Peddamma Gudi': { lat: 17.4307, lng: 78.4084, te: 'పెద్దమ్మ గుడి', hi: 'पेद्दम्मा गुडी', ur: 'پیداما گڈی', landmark: 'Sri Peddamma Thalli Temple', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Jubilee Hills Check Post': { lat: 17.4288, lng: 78.4129, te: 'జూబ్లీ హిల్స్ చెక్ పోస్ట్', hi: 'जुबली हिल्स चेक पोस्ट', ur: 'جوبلی ہلز چیک پوسٹ', landmark: 'KBR National Park & Check Post', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Road No.5 Jubilee Hills': { lat: 17.4301, lng: 78.4232, te: 'రోడ్ నం.5 జూబ్లీ హిల్స్', hi: 'रोड नं. 5 जुबली हिल्स', ur: 'روڈ نمبر 5 جوبلی ہلز', landmark: 'Venkatagiri & Jubilee Hills Road 5', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Yusufguda': { lat: 17.4352, lng: 78.4266, te: 'యూసుఫ్‌గూడ', hi: 'यूसुफगुडा', ur: 'یوسف گوڑہ', landmark: 'Kotla Vijayabhaskara Reddy Stadium', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Madhura Nagar': { lat: 17.4374, lng: 78.4368, te: 'మధుర నగర్', hi: 'मधुरा नगर', ur: 'مدھورا نگر', landmark: 'Madhura Nagar Main Road', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Begumpet': { lat: 17.4379, lng: 78.4567, te: 'బేగంపేట్', hi: 'बेगमपेट', ur: 'بیگم پیٹ', landmark: 'Begumpet Railway Station & Country Club', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Prakash Nagar': { lat: 17.4417, lng: 78.4664, te: 'ప్రకాశ్ నగర్', hi: 'प्रकाश नगर', ur: 'پرکاش نگر', landmark: 'Begumpet Old Airport Road', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Rasoolpura': { lat: 17.4433, lng: 78.4754, te: 'రసూల్‌పురా', hi: 'रसूलपुरा', ur: 'رسول پورہ', landmark: 'Rasoolpura Junction & Minister Road', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Paradise': { lat: 17.4434, lng: 78.4854, te: 'ప్యారడైజ్', hi: 'पैराडाइज', ur: 'پیراڈائز', landmark: 'Paradise Circle & Gymkhana Grounds', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'JBS Parade Ground': { lat: 17.4423, lng: 78.4976, te: 'జె.బి.ఎస్ పరేడ్ గ్రౌండ్', hi: 'जे.बी.एस परेड ग्राउंड', ur: 'جے بی ایس پریڈ گراؤنڈ', landmark: 'Jubilee Bus Station · Blue ↔ Green Interchange', parking: true, elevator: true, platforms: 'L1 Blue Line · L2 Green Line' },
  'Secunderabad East': { lat: 17.4357, lng: 78.5015, te: 'సికింద్రాబాద్ ఈస్ట్', hi: 'सिकंदराबाद ईस्ट', ur: 'سکندرآباد ایسٹ', landmark: 'Secunderabad Junction Railway Station', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Mettuguda': { lat: 17.4356, lng: 78.5194, te: 'మెట్టుగూడ', hi: 'मेट्टुगुडा', ur: 'میٹوگوڑہ', landmark: 'Railway Hospital & Sitaphalmandi MMTS', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Tarnaka': { lat: 17.4281, lng: 78.5323, te: 'తార్నాక', hi: 'तारनाका', ur: 'تارناکہ', landmark: 'IICT & Osmania University Approach', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Habsiguda': { lat: 17.4201, lng: 78.5403, te: 'హబ్సిగూడ', hi: 'हब्सीगुडा', ur: 'حبسی گوڑہ', landmark: 'CCMB & Habsiguda X Roads', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'NGRI': { lat: 17.4148, lng: 78.5484, te: 'ఎన్ జి ఆర్ ఐ', hi: 'एन जी आर आई', ur: 'این جی آر آئی', landmark: 'CSIR-NGRI Campus', parking: false, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Stadium': { lat: 17.4083, lng: 78.5535, te: 'స్టేడియం', hi: 'स्टेडियम', ur: 'اسٹیڈیم', landmark: 'Rajiv Gandhi International Cricket Stadium', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Uppal': { lat: 17.4006, lng: 78.5601, te: 'ఉప్పల్', hi: 'उप्पल', ur: 'اپل', landmark: 'Uppal Ring Road & Survey of India', parking: true, elevator: true, platforms: 'P1 Nagole · P2 Raidurg' },
  'Nagole': { lat: 17.3908, lng: 78.5588, te: 'నాగోల్', hi: 'नागोल', ur: 'ناگول', landmark: 'Nagole Depot & Musi Bridge', parking: true, elevator: true, platforms: 'P1 Terminal · P2 Raidurg' },

  // Green Line (7 intermediate)
  'Secunderabad West': { lat: 17.4337, lng: 78.4995, te: 'సికింద్రాబాద్ వెస్ట్', hi: 'सिकंदराबाद वेस्ट', ur: 'سکندرآباد ویسٹ', landmark: 'Secunderabad Station Gate 5 & Alpha Hotel', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
  'Gandhi Hospital': { lat: 17.4256, lng: 78.5019, te: 'గాంధీ హాస్పిటల్', hi: 'गांधी हॉस्पिटल', ur: 'گاندھی ہسپتال', landmark: 'Gandhi Medical College & Hospital', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
  'Musheerabad': { lat: 17.4191, lng: 78.5005, te: 'ముషీరాబాద్', hi: 'मुशीराबाद', ur: 'مشیرآباد', landmark: 'Musheerabad X Roads', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
  'RTC X Roads': { lat: 17.4068, lng: 78.4969, te: 'ఆర్ టి సి క్రాస్ రోడ్స్', hi: 'आर टी सी क्रॉस रोड्स', ur: 'آر ٹی سی کراس روڈز', landmark: 'Sandhya Theatre & Bawarchi', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
  'Chikkadpally': { lat: 17.4006, lng: 78.4951, te: 'చిక్కడపల్లి', hi: 'चिक्कडपल्ली', ur: 'چکڑپلی', landmark: 'City Central Library & Chikkadpally', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
  'Narayanguda': { lat: 17.3941, lng: 78.4904, te: 'నారాయణగూడ', hi: 'नारायणगुडा', ur: 'نارائن گوڑہ', landmark: 'YMCA & Narayanguda Flyover', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
  'Sultan Bazaar': { lat: 17.3863, lng: 78.4859, te: 'సుల్తాన్ బజార్', hi: 'सुल्तान बाजार', ur: 'سلطان بازار', landmark: 'Koti Market & Sultan Bazaar Clock Tower', parking: false, elevator: true, platforms: 'P1 MGBS · P2 JBS' },
};

export function getLocalizedStationName(name: string, lang: AppLanguage): string {
  if (lang === 'en') return name;
  return STATION_META[name]?.[lang] ?? name;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestStation(
  lat: number,
  lng: number
): { name: string; distanceKm: number; walkMinutes: number } {
  let bestName = 'Ameerpet';
  let bestDist = Infinity;
  for (const [name, meta] of Object.entries(STATION_META)) {
    const d = haversineKm(lat, lng, meta.lat, meta.lng);
    if (d < bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  const distanceKm = Number(bestDist.toFixed(2));
  const walkMinutes = Math.max(1, Math.round((bestDist / 4.8) * 60));
  return { name: bestName, distanceKm, walkMinutes };
}

export interface LiveServiceStatus {
  isPeak: boolean;
  isOperating: boolean;
  closingSoon: boolean;
  periodLabel: string;
  nextTrainMin: Record<LineId, number>;
  frequencyLabel: Record<LineId, string>;
}

export function getLiveServiceStatus(now = new Date()): LiveServiceStatus {
  const minsOfDay = now.getHours() * 60 + now.getMinutes();
  const isOperating = minsOfDay >= 6 * 60 && minsOfDay <= 23 * 60 + 30;
  const closingSoon = minsOfDay >= 22 * 60 + 45 && minsOfDay <= 23 * 60 + 30;
  const isMorningPeak = minsOfDay >= 8 * 60 && minsOfDay < 11 * 60;
  const isEveningPeak = minsOfDay >= 17 * 60 && minsOfDay < 20 * 60;
  const isPeak = isOperating && (isMorningPeak || isEveningPeak);

  const periodLabel = !isOperating
    ? 'Closed (Opens 06:00 AM)'
    : closingSoon
    ? 'Last Trains Running'
    : isPeak
    ? 'Peak Hour Service'
    : 'Off-Peak Service';

  const redBlueFreq = isPeak ? 4 : 8;
  const greenFreq = 12;

  const nextRed = isOperating ? Math.max(1, redBlueFreq - (now.getMinutes() % redBlueFreq)) : 0;
  const nextBlue = isOperating ? Math.max(1, redBlueFreq - ((now.getMinutes() + 2) % redBlueFreq)) : 0;
  const nextGreen =
    isOperating && minsOfDay <= 23 * 60
      ? Math.max(1, greenFreq - (now.getMinutes() % greenFreq))
      : 0;

  return {
    isPeak,
    isOperating,
    closingSoon,
    periodLabel,
    nextTrainMin: {
      red: nextRed,
      blue: nextBlue,
      green: nextGreen,
    },
    frequencyLabel: {
      red: isPeak ? 'Every 4–5 min' : 'Every 7–10 min',
      blue: isPeak ? 'Every 4–5 min' : 'Every 7–10 min',
      green: 'Every 12 min',
    },
  };
}

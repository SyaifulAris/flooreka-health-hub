import type { Reference } from '@/lib/types';

/** Rujukan rasmi yang digunakan dalam kandungan. URL dihadkan kepada laman utama rasmi untuk mengelak pautan rosak. */
export const R = {
  myhealth: { title: 'Portal MyHEALTH, Kementerian Kesihatan Malaysia', url: 'http://www.myhealth.gov.my/' },
  kkm: { title: 'Kementerian Kesihatan Malaysia (KKM)', url: 'https://www.moh.gov.my/' },
  who: { title: 'World Health Organization (WHO) – Fact sheets', url: 'https://www.who.int/news-room/fact-sheets' },
  nutrition: { title: 'Malaysian Dietary Guidelines 2020 & Panduan Pinggan Sihat Malaysia, Bahagian Pemakanan KKM', url: 'https://nutrition.moh.gov.my/' },
  cpgHtn: { title: 'Clinical Practice Guidelines: Management of Hypertension (5th Ed., 2018), KKM' },
  cpgDm: { title: 'Clinical Practice Guidelines: Management of Type 2 Diabetes Mellitus (6th Ed., 2020), KKM' },
  cpgLipid: { title: 'Clinical Practice Guidelines: Management of Dyslipidaemia (5th Ed., 2017), KKM' },
  cpgObes: { title: 'Clinical Practice Guidelines: Management of Obesity, KKM' },
  cpgDengue: { title: 'Clinical Practice Guidelines: Management of Dengue Infection in Adults (3rd Ed., 2015), KKM' },
  cpgTb: { title: 'Clinical Practice Guidelines: Management of Tuberculosis (4th Ed., 2021), KKM' },
  cpgGout: { title: 'Clinical Practice Guidelines: Management of Gout (2nd Ed., 2021), KKM' },
  cpgCkd: { title: 'Clinical Practice Guidelines: Management of Chronic Kidney Disease (2nd Ed., 2018), KKM' },
  cpgStroke: { title: 'Clinical Practice Guidelines: Management of Ischaemic Stroke (3rd Ed., 2020), KKM' },
  cpgAsthma: { title: 'Clinical Practice Guidelines: Management of Asthma in Adults (2017), KKM' },
  cpgTobacco: { title: 'Clinical Practice Guidelines: Treatment of Tobacco Use Disorder (2016), KKM' },
  cpgMdd: { title: 'Clinical Practice Guidelines: Management of Major Depressive Disorder (2nd Ed., 2019), KKM' },
  nag: { title: 'National Antimicrobial Guideline (3rd Ed., 2019), Kementerian Kesihatan Malaysia' },
  nip: { title: 'Program Imunisasi Kebangsaan (Jadual Imunisasi Kanak-kanak), Kementerian Kesihatan Malaysia', url: 'https://www.moh.gov.my/' },
  whoHand: { title: 'WHO Guidelines on Hand Hygiene in Health Care (2009)' },
  whoPa: { title: 'WHO Guidelines on Physical Activity and Sedentary Behaviour (2020)' },
  whoBf: { title: 'WHO – Infant and young child feeding (fact sheet)', url: 'https://www.who.int/news-room/fact-sheets' },
  ministryNotice: { title: 'Kenyataan & hebahan rasmi Kementerian Kesihatan Malaysia', url: 'https://www.moh.gov.my/' },
} satisfies Record<string, Reference>;

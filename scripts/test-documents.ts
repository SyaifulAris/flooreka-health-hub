/* Ujian utiliti Dokumen Klinik: npx tsx scripts/test-documents.ts */
import assert from 'node:assert/strict';
import { ageText, bmi, daysInclusive, fmtDate, fmtTime, parseMyKad, safeFileName, waNumber } from '../src/components/admin/documents/doc-utils';

const today = new Date('2026-12-26T03:00:00Z');
assert.deepEqual(parseMyKad('260424101843', today), { dob: '2026-04-24', sex: 'M' });
assert.deepEqual(parseMyKad('901210-07-5034', today), { dob: '1990-12-10', sex: 'F' });
assert.deepEqual(parseMyKad('261231-10-1235', today), { dob: '1926-12-31', sex: 'M' }, 'tarikh masa depan → abad lepas');
assert.equal(parseMyKad('900231101234', today), null, 'tarikh tidak wujud');
assert.equal(parseMyKad('12345', today), null);

assert.equal(ageText('1990-12-10', '2026-12-26', 'ms'), '36 tahun');
assert.equal(ageText('1990-12-27', '2026-12-26', 'en'), '35 years');
assert.equal(ageText('2026-04-24', '2026-11-10', 'ms'), '6 bulan');
assert.equal(ageText('2025-08-01', '2026-11-10', 'en'), '1 year 3 months');
assert.equal(ageText('2026-11-01', '2026-11-13', 'ms'), '12 hari');
assert.equal(ageText('2027-01-01', '2026-11-13', 'ms'), '');

assert.equal(daysInclusive('2026-11-10', '2026-11-11'), 2);
assert.equal(daysInclusive('2026-11-12', '2026-11-11'), null);
assert.equal(bmi('170', '65'), '22.5');
assert.equal(bmi('17', '65'), '');
assert.equal(fmtDate('2026-11-10'), '10/11/2026');
assert.equal(fmtTime('14:05', 'ms'), '2:05 PTG');
assert.equal(fmtTime('00:30', 'en'), '12:30 AM');
assert.equal(waNumber('011-5338 8984'), '601153388984');
assert.equal(waNumber('+60 12-345 6789'), '60123456789');
assert.equal(waNumber('123456789'), '60123456789');
assert.equal(waNumber('12'), '');
assert.equal(safeFileName('Surat Rujukan', 'Ali bin Abu (Jr.)', '26/12/2026'), 'Surat_Rujukan_Ali_bin_Abu_Jr._26_12_2026.pdf');
console.log('Semua ujian utiliti dokumen LULUS');

// Akaun nama pengguna
import { loginEmail, usernameOf, accountLabel, USERNAME_RE } from '../src/lib/staff-account';
assert.equal(loginEmail(' Ain '), 'ain@flooreka-health-hub.vercel.app');
assert.equal(loginEmail('PTFJ'), 'ptfj@flooreka-health-hub.vercel.app');
assert.equal(loginEmail('syaifularis88@gmail.com'), 'syaifularis88@gmail.com');
assert.equal(usernameOf('salikin@flooreka-health-hub.vercel.app'), 'salikin');
assert.equal(usernameOf('syaifularis88@gmail.com'), null);
assert.equal(accountLabel('izan@flooreka-health-hub.vercel.app'), 'Nama pengguna: izan');
assert.ok(USERNAME_RE.test('ptfj') && !USERNAME_RE.test('a') && !USERNAME_RE.test('ali baba'));
console.log('Semua ujian akaun nama pengguna LULUS');

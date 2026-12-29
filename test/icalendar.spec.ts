/* eslint-disable max-len */
import {expect, test} from 'vitest';
import {
  HebrewCalendar,
  Location,
  Event,
  flags,
  ParshaEvent,
  TimedEvent,
  CalOptions,
  HebrewDateEvent,
  OmerEvent,
} from '@hebcal/core';
import {HDate} from '@hebcal/hdate';
import '@hebcal/learning';
import {
  ICalOptions,
  IcalEvent,
  eventsToIcalendar,
  icalEventsToString,
} from '../src/icalendar';

/**
 * @private
 */
function findLine(lines: string[], propName: string): string | null {
  const line = lines.find(line => line.startsWith(propName));
  if (line) {
    return line.substring(line.indexOf(':') + 1);
  }
  return null;
}

test('ical-sedra', () => {
  const options: CalOptions = {
    year: 1993,
    month: 4,
    sedrot: true,
    noHolidays: true,
  };
  const events = HebrewCalendar.calendar(options);
  const icalOpts: ICalOptions = {...options, dtstamp: 'X'};
  events[0].memo =
    'Torah: Leviticus 6:1-8:36\n' +
    'Haftarah: Malachi 3:4-24 | Shabbat HaGadol\n\n' +
    'https://hebcal.com/s/5753/25?us=ical&um=icalendar';
  const tzav = new IcalEvent(events[0], icalOpts);
  let lines = tzav.toString().split('\r\n');
  let expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Parsha',
    'SUMMARY:Parashat Tzav',
    'DTSTART;VALUE=DATE:19930403',
    'DTEND;VALUE=DATE:19930404',
    'UID:hebcal-19930403-b025cb50',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'DESCRIPTION:Torah: Leviticus 6:1-8:36\\nHaftarah: Malachi 3:4-24 | Shabbat ',
    ' HaGadol\\n\\nhttps://hebcal.com/s/5753/25?us=ical&um=icalendar',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);

  const options2 = {year: 1993, month: 6, sedrot: true, noHolidays: true};
  const events2 = HebrewCalendar.calendar(options2);
  const icalOpts2: ICalOptions = {...options2, dtstamp: 'X'};
  events2[2].memo =
    'Torah: Numbers 16:1-18:32, 28:9-15\n' +
    'Haftarah: Isaiah 66:1-24 | Shabbat Rosh Chodesh\n\n' +
    'https://hebcal.com/s/5753/38?us=ical&um=icalendar';
  const korach = new IcalEvent(events2[2], icalOpts2);
  lines = korach.toString().split('\r\n');
  expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Parsha',
    'SUMMARY:Parashat Korach',
    'DTSTART;VALUE=DATE:19930619',
    'DTEND;VALUE=DATE:19930620',
    'UID:hebcal-19930619-a23938d3',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'DESCRIPTION:Torah: Numbers 16:1-18:32\\, 28:9-15\\nHaftarah: Isaiah 66:1-24 ',
    ' | Shabbat Rosh Chodesh\\n\\nhttps://hebcal.com/s/5753/38?us=ical&um=icalenda',
    ' r',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('ical-transp-opaque', () => {
  const options: CalOptions = {
    year: 1993,
    month: 4,
    noMinorFast: true,
    noRoshChodesh: true,
    noSpecialShabbat: true,
  };
  const icalOpts: ICalOptions = {
    ...options,
    dtstamp: 'X',
    emoji: true,
  };
  const events = HebrewCalendar.calendar(options);
  const memo = 'Passover, the Feast of Unleavened Bread';
  events[0].memo = memo;
  let lines = new IcalEvent(events[0], icalOpts).toString().split('\r\n');
  let expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:🫓🍷 Erev Pesach',
    'DTSTART;VALUE=DATE:19930405',
    'DTEND;VALUE=DATE:19930406',
    'UID:hebcal-19930405-b899d38a',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'DESCRIPTION:Passover\\, the Feast of Unleavened Bread',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);

  lines = new IcalEvent(events[1], icalOpts).toString().split('\r\n');
  expect(findLine(lines, 'SUMMARY')).toBe('🫓🍷 Pesach I');
  expect(findLine(lines, 'TRANSP')).toBe('OPAQUE');

  events[2].memo = memo;
  lines = new IcalEvent(events[2], icalOpts).toString().split('\r\n');
  expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:🫓 Pesach II',
    'DTSTART;VALUE=DATE:19930407',
    'DTEND;VALUE=DATE:19930408',
    'UID:hebcal-19930407-8a7f3521',
    'TRANSP:OPAQUE',
    'X-MICROSOFT-CDO-BUSYSTATUS:OOF',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'DESCRIPTION:Passover\\, the Feast of Unleavened Bread',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);

  lines = new IcalEvent(events[3], icalOpts).toString().split('\r\n');
  expect(findLine(lines, 'SUMMARY')).toBe('🫓 Pesach III (CH’’M)');
  expect(findLine(lines, 'TRANSP')).toBe('TRANSPARENT');
});

test('ical-candles', () => {
  const options: CalOptions = {
    start: new Date(1993, 2, 12),
    end: new Date(1993, 2, 14),
    location: new Location(
      41.85003,
      -87.65005,
      false,
      'America/Chicago',
      'Chicago',
      'US',
      4887398
    ),
    candlelighting: true,
    noHolidays: true,
  };
  const icalOpts: ICalOptions = {
    ...options,
    dtstamp: 'X',
    emoji: true,
  };
  const events = HebrewCalendar.calendar(options);
  const ical = new IcalEvent(events[0], icalOpts);
  let lines = ical.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:🕯️ Candle lighting',
    'DTSTART;TZID=America/Chicago:19930312T173500',
    'DTEND;TZID=America/Chicago:19930312T173500',
    'UID:hebcal-19930312-37b70ea1-4887398',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'CLASS:PUBLIC',
    'LOCATION:Chicago',
    'GEO:41.85003;-87.65005',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Event reminder',
    'TRIGGER:-P0DT0H10M0S',
    'END:VALARM',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);

  const havdalah = new IcalEvent(events[1], icalOpts);
  lines = havdalah.toString().split('\r\n');
  expect(lines.length).toBe(13);
  expect(lines[0]).toBe('BEGIN:VEVENT');
  expect(findLine(lines, 'SUMMARY')).toBe('✨ Havdalah');
  expect(findLine(lines, 'LOCATION')).toBe('Chicago');
});

test('ical-dafyomi', () => {
  const options: CalOptions = {
    year: 1993,
    month: 3,
    noHolidays: true,
    dailyLearning: {dafYomi: true},
    locale: 'he',
  };
  const ev = HebrewCalendar.calendar(options)[0];
  expect(ev.getDesc()).toBe('Nedarim 14');
  const icalOpts: ICalOptions = {...options, dtstamp: 'X'};
  const ical = new IcalEvent(ev, icalOpts);
  const lines = ical.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Daf Yomi',
    'SUMMARY:נדרים דף י״ד',
    'DTSTART;VALUE=DATE:19930301',
    'DTEND;VALUE=DATE:19930302',
    'UID:hebcal-19930301-e9496fc2',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'LOCATION:דַּף יוֹמִי',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('eventsToIcalendar', async () => {
  const options: CalOptions = {
    year: 2020,
    month: 2,
    sedrot: true,
    candlelighting: true,
    location: Location.lookup('Hawaii'),
  };
  const events = HebrewCalendar.calendar(options);
  const icalOpts: ICalOptions = {...options, prodid: 'X'};
  const ical = await eventsToIcalendar(events, icalOpts);
  const lines = ical.split('\r\n').slice(0, 12);
  const expected = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:X',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-LOTUS-CHARSET:UTF-8',
    'REFRESH-INTERVAL;VALUE=DURATION:P7D',
    'X-PUBLISHED-TTL:P7D',
    'X-WR-CALNAME:Hebcal Hawaii February 2020',
    'X-WR-TIMEZONE;VALUE=TEXT:Pacific/Honolulu',
    'BEGIN:VTIMEZONE',
    'TZID:Pacific/Honolulu',
  ];
  expect(lines).toEqual(expected);
});

test('subscribe-suppress-title-years', async () => {
  const options: CalOptions = {
    year: 2026,
    month: 2,
    sedrot: true,
    candlelighting: true,
    location: Location.lookup('Hawaii'),
  };
  const events = HebrewCalendar.calendar(options);
  const icalOpts: ICalOptions = {...options, prodid: 'X', subscribe: '1'};
  const ical = await eventsToIcalendar(events, icalOpts);
  const lines = ical.split('\r\n');
  expect(findLine(lines, 'X-WR-CALNAME')).toBe('Hebcal Hawaii');

  icalOpts.subscribe = false;
  const ical2 = await eventsToIcalendar(events, icalOpts);
  const lines2 = ical2.split('\r\n');
  expect(findLine(lines2, 'X-WR-CALNAME')).toBe('Hebcal Hawaii February 2026');
});

test('eventsToIcalendar-no-vtimezone', async () => {
  const options: CalOptions = {
    year: 2020,
    month: 2,
    sedrot: true,
    candlelighting: true,
    location: Location.lookup('Boston'),
  };
  const events = HebrewCalendar.calendar(options);
  const icalOpts: ICalOptions = {...options, prodid: 'X'};
  const ical = await eventsToIcalendar(events, icalOpts);
  const lines = ical.split('\r\n').slice(0, 11);
  const expected = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:X',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-LOTUS-CHARSET:UTF-8',
    'REFRESH-INTERVAL;VALUE=DURATION:P7D',
    'X-PUBLISHED-TTL:P7D',
    'X-WR-CALNAME:Hebcal Boston February 2020',
    'X-WR-TIMEZONE;VALUE=TEXT:America/New_York',
    'BEGIN:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('appendHebrewToSubject', () => {
  const options: CalOptions = {
    start: new Date(2020, 4, 23),
    end: new Date(2020, 4, 30),
    sedrot: true,
    candlelighting: true,
    location: Location.lookup('Gibraltar'),
  };
  const icalOpts: ICalOptions = {
    ...options,
    appendHebrewToSubject: true,
    emoji: true,
  };
  const events = HebrewCalendar.calendar(options);
  const icals = events.map(ev => new IcalEvent(ev, icalOpts));
  const summary = icals.map(i =>
    i
      .toString()
      .split('\r\n')
      .find(s => s.startsWith('SUMMARY'))
  );
  const expected = [
    'SUMMARY:Parashat Bamidbar / פָּרָשַׁת בְּמִדְבַּר',
    'SUMMARY:✨ Havdalah / הַבְדָּלָה',
    'SUMMARY:🌒 Rosh Chodesh Sivan / רֹאשׁ חוֹדֶשׁ סִיוָן',
    'SUMMARY:⛰️🌸 Erev Shavuot / עֶרֶב שָׁבוּעוֹת',
    'SUMMARY:🕯️ Candle lighting / הַדְלָקַת נֵרוֹת',
    'SUMMARY:⛰️🌸 Shavuot I / שָׁבוּעוֹת א׳',
    'SUMMARY:🕯️ Candle lighting / הַדְלָקַת נֵרוֹת',
    'SUMMARY:⛰️🌸 Shavuot II / שָׁבוּעוֹת ב׳',
    'SUMMARY:✨ Havdalah / הַבְדָּלָה',
  ];
  expect(summary).toEqual(expected);
});

test('chanukah-candles', () => {
  const options: CalOptions = {
    start: new Date(2020, 11, 11),
    end: new Date(2020, 11, 11),
    location: Location.lookup('Boston'),
    candlelighting: true,
  };
  const icalOpts: ICalOptions = {
    ...options,
    dtstamp: 'X',
    emoji: true,
  };
  const events = HebrewCalendar.calendar(options);
  const ical = new IcalEvent(events[0], icalOpts);
  const lines = ical.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:🕎2️⃣ Chanukah: 2 Candles',
    'DTSTART;TZID=America/New_York:20201211T155300',
    'DTEND;TZID=America/New_York:20201211T155300',
    'UID:hebcal-20201211-bf71330e-boston',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'CLASS:PUBLIC',
    'LOCATION:Boston',
    'GEO:42.35843;-71.05977',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('ical-il-url', () => {
  const options: CalOptions = {
    start: new Date(2021, 8, 28),
    end: new Date(2021, 8, 28),
    il: true,
  };
  const icalOpts: ICalOptions = {
    ...options,
    dtstamp: 'X',
    emoji: true,
  };
  const events = HebrewCalendar.calendar(options);
  const ical = new IcalEvent(events[0], icalOpts);
  const lines = ical.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:✡️ Shmini Atzeret',
    'DTSTART;VALUE=DATE:20210928',
    'DTEND;VALUE=DATE:20210929',
    'UID:hebcal-20210928-e6edcf39',
    'TRANSP:OPAQUE',
    'X-MICROSOFT-CDO-BUSYSTATUS:OOF',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('userEvent', () => {
  const hd = new HDate(new Date(2021, 1, 13));
  const userEvent = new Event(hd, 'User Event', flags.USER_EVENT, {
    uid: 'foo-bar-baaz',
  });
  const ical = new IcalEvent(userEvent, {dtstamp: 'X'});
  const lines = ical.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Personal',
    'SUMMARY:User Event',
    'DTSTART;VALUE=DATE:20210213',
    'DTEND;VALUE=DATE:20210214',
    'UID:foo-bar-baaz',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Event reminder',
    'TRIGGER:-P0DT12H0M0S',
    'END:VALARM',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('relcalid', async () => {
  const event = new HebrewDateEvent(new HDate(new Date(2021, 1, 13)));
  const relcalid = '01enedk40bytfd4enm1673bdqh';
  const icalOpts: ICalOptions = {relcalid, prodid: 'X', dtstamp: 'X'};
  (event as any).uid = 'X';
  const ical = await eventsToIcalendar([event], icalOpts);
  const lines = ical.split('\r\n');
  const expected = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:X',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-LOTUS-CHARSET:UTF-8',
    'REFRESH-INTERVAL;VALUE=DURATION:P7D',
    'X-PUBLISHED-TTL:P7D',
    'X-WR-CALNAME:Hebcal Diaspora February 2021',
    `X-WR-RELCALID:${relcalid}`,
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'SUMMARY:1st of Adar\\, 5781',
    'DTSTART;VALUE=DATE:20210213',
    'DTEND;VALUE=DATE:20210214',
    'UID:X',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];
  expect(lines).toEqual(expected);
});

test('fastStartEnd', () => {
  const options: CalOptions = {
    start: new Date(2021, 5, 27),
    end: new Date(2021, 5, 27),
    location: Location.lookup('Providence'),
    candlelighting: true,
  };
  const icalOpts: ICalOptions = {
    ...options,
    emoji: true,
  };
  const events = HebrewCalendar.calendar(options);
  const icals = events
    .map(ev => new IcalEvent(ev, icalOpts))
    .map(i => i.toString());
  const actual = icals.map(s =>
    s.split('\r\n').filter(s => {
      return (
        s.startsWith('SUMMARY') ||
        s.startsWith('DTSTART') ||
        s.startsWith('DESCRIPTION')
      );
    })
  );
  const expected = [
    ['SUMMARY:Fast begins', 'DTSTART;TZID=America/New_York:20210627T032000'],
    ['SUMMARY:✡️ Tzom Tammuz', 'DTSTART;VALUE=DATE:20210627'],
    ['SUMMARY:Fast ends', 'DTSTART;TZID=America/New_York:20210627T210700'],
  ];
  expect(actual).toEqual(expected);
});

test('publishedTTL', async () => {
  const event = new HebrewDateEvent(new HDate(new Date(2021, 1, 13)));
  const ical = await eventsToIcalendar([event], {publishedTTL: 'P2D'});
  const lines = ical.split('\r\n');
  expect(lines[6]).toBe('REFRESH-INTERVAL;VALUE=DURATION:P2D');
  expect(lines[7]).toBe('X-PUBLISHED-TTL:P2D');
  const ical2 = await eventsToIcalendar([event], {publishedTTL: false});
  expect(ical2.indexOf('REFRESH-INTERVAL')).toBe(-1);
  expect(ical2.indexOf('X-PUBLISHED-TTL')).toBe(-1);
});

test('OmerEvent', () => {
  const ev = new OmerEvent(new HDate(22, 'Iyyar', 5781), 37);
  const icalOpts: ICalOptions = {emoji: true, dtstamp: 'X'};
  const icalEvent = new IcalEvent(ev, icalOpts);
  const lines = icalEvent.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'SUMMARY:37th day of the Omer ㊲',
    'DTSTART;VALUE=DATE:20210504',
    'DTEND;VALUE=DATE:20210505',
    'UID:hebcal-20210504-45f4acad',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Event reminder',
    'TRIGGER:-P0DT3H30M0S',
    'END:VALARM',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('omer-alarm', () => {
  const dt = new Date(2022, 3, 26);
  const options: ICalOptions = {
    start: dt,
    end: dt,
    noHolidays: true,
    omer: true,
    candlelighting: true,
    location: Location.lookup('Vancouver'),
  };
  const ev = HebrewCalendar.calendar(options)[0];
  const ical = new IcalEvent(ev, options);
  const lines = ical.toString().split('\r\n');
  const alarm = lines.slice(lines.length - 6);
  const expected = [
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Event reminder',
    'TRIGGER;VALUE=DATE-TIME:20220426T040300Z',
    'END:VALARM',
    'END:VEVENT',
  ];
  expect(alarm).toEqual(expected);
});

/** @private */
class TestEvent extends Event {
  uid: string;
  constructor(date: HDate) {
    super(date, 'Test Event', 0);
    this.uid = 'X';
  }
  url(): string {
    return 'https://www.hebcal.com/foobar';
  }
  getCategories(): string[] {
    return ['holiday'];
  }
}

test('utm_campaign', () => {
  const ev = new TestEvent(new HDate(22, 'Iyyar', 5781));
  const icalOpts: ICalOptions = {
    utmSource: 'baaz',
    utmCampaign: 'quux',
    dtstamp: 'X',
    url: true,
  };
  const icalEvent = new IcalEvent(ev, icalOpts);
  const lines = icalEvent.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:Test Event',
    'DTSTART;VALUE=DATE:20210504',
    'DTEND;VALUE=DATE:20210505',
    'UID:X',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'URL:https://www.hebcal.com/foobar?utm_source=baaz&utm_medium=icalendar&utm',
    ' _campaign=quux',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('caldesc', async () => {
  const ev = new TestEvent(new HDate(22, 'Iyyar', 5781));
  const ical = await eventsToIcalendar([ev], {
    caldesc:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua',
  });
  const lines = ical.split('\r\n').slice(9, 11);
  const expected = [
    'X-WR-CALDESC:Lorem ipsum dolor sit amet\\, consectetur adipiscing elit\\, se',
    ' d do eiusmod tempor incididunt ut labore et dolore magna aliqua',
  ];
  expect(lines).toEqual(expected);
  const all = ical.split('\r\n');
  for (const element of all) {
    expect(element.length <= 75).toBe(true);
  }

  const ical2 = await eventsToIcalendar([ev], {
    caldesc:
      'לורם איפסום דולור סיט אמט, קונסקטורר אדיפיסינג אלית להאמית קרהשק סכעיט דז מא, מנכם למטכין נשואי מנורך. קולהע צופעט למרקוח איבן איף, ברומץ כלרשט מיחוצים.',
  });
  const lines2 = ical2.split('\r\n').slice(9, 13);
  const expected2 = [
    'X-WR-CALDESC:לורם איפסום דולור סיט אמט\\, קונסקט',
    ' ורר אדיפיסינג אלית להאמית קרהשק סכעיט דז',
    '  מא\\, מנכם למטכין נשואי מנורך. קולהע צופעט',
    '  למרקוח איבן איף\\, ברומץ כלרשט מיחוצים.',
  ];
  expect(lines2).toEqual(expected2);
  const all2 = ical2.split('\r\n');
  for (const element of all2) {
    expect(element.length <= 75).toBe(true);
  }
});

test('uid', () => {
  const ical1 = new IcalEvent(
    new Event(new HDate(22, 'Iyyar', 5781), 'Foo Bar'),
    {}
  );
  expect(ical1.getUid()).toBe('hebcal-20210504-568cd823');
  const ical2 = new IcalEvent(
    new Event(new HDate(2, 'Cheshvan', 5782), 'Hello World'),
    {}
  );
  expect(ical2.getUid()).toBe('hebcal-20211008-197683ce');

  const latitude = -23.5475;
  const longitude = -46.63611;
  const tzid = 'America/Sao_Paulo';
  const cityName = 'São Paulo, Brazil';
  const location = new Location(latitude, longitude, false, tzid, cityName);
  const timedEv = new TimedEvent(
    new HDate(3, 'Kislev', 5783),
    'Foo Bar',
    flags.LIGHT_CANDLES,
    new Date(),
    location
  );
  const ical3 = new IcalEvent(timedEv, {});
  expect(ical3.getUid()).toBe('hebcal-20221127-568cd823');

  const ical4 = new IcalEvent(timedEv, {location});
  expect(ical4.getUid()).toBe('hebcal-20221127-568cd823-s-o-paulo-brazil');

  const loc2 = new Location(
    latitude,
    longitude,
    false,
    tzid,
    cityName,
    undefined,
    12345
  );
  const ical5 = new IcalEvent(timedEv, {location: loc2});
  expect(ical5.getUid()).toBe('hebcal-20221127-568cd823-12345');
});

const CHICAGO_TZID = 'America/Chicago';
const chicagoLocation = new Location(
  41.85003,
  -87.65005,
  false,
  CHICAGO_TZID,
  'Chicago'
);

/**
 * `HDate` derives its calendar day from the host's *local* Date components
 * (not from any location's timezone), so a test that hardcodes a location
 * like America/Chicago must also pin the process's own local timezone to
 * match — otherwise the Gregorian day (and therefore the whole test) shifts
 * depending on where it's run.
 */
function withTz<T>(tzid: string, fn: () => T): T {
  const original = process.env.TZ;
  process.env.TZ = tzid;
  try {
    return fn();
  } finally {
    if (original === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = original;
    }
  }
}

test('timed-event-duration', () => {
  withTz(CHICAGO_TZID, () => {
    const startAt1430 = new Date(2023, 5, 15, 14, 30);
    const ev1430 = new TimedEvent(
      new HDate(startAt1430),
      'Foo Bar',
      flags.USER_EVENT,
      startAt1430,
      chicagoLocation
    );
    ev1430.duration = 15;
    const ical1430 = new IcalEvent(ev1430, {
      location: chicagoLocation,
      dtstamp: 'X',
    });
    const lines1430 = ical1430.toString().split('\r\n');
    expect(findLine(lines1430, 'DTSTART')).toBe('20230615T143000');
    expect(findLine(lines1430, 'DTEND')).toBe('20230615T144500');

    const startAt2050 = new Date(2023, 5, 15, 20, 50);
    const ev2050 = new TimedEvent(
      new HDate(startAt2050),
      'Foo Bar',
      flags.USER_EVENT,
      startAt2050,
      chicagoLocation
    );
    ev2050.duration = 20;
    const ical2050 = new IcalEvent(ev2050, {
      location: chicagoLocation,
      dtstamp: 'X',
    });
    const lines2050 = ical2050.toString().split('\r\n');
    expect(findLine(lines2050, 'DTSTART')).toBe('20230615T205000');
    expect(findLine(lines2050, 'DTEND')).toBe('20230615T211000');
  });
});

test('timed-event-duration-floating', () => {
  // The TimedEvent still needs a location to compute its wall-clock time,
  // but omitting `location` from ICalOptions means IcalEvent has nothing to
  // key a TZID off of, so DTSTART/DTEND should be floating (no TZID param).
  withTz(CHICAGO_TZID, () => {
    const startAt1430 = new Date(2023, 5, 15, 14, 30);
    const ev1430 = new TimedEvent(
      new HDate(startAt1430),
      'Foo Bar',
      flags.USER_EVENT,
      startAt1430,
      chicagoLocation
    );
    ev1430.duration = 15;
    const ical1430 = new IcalEvent(ev1430, {dtstamp: 'X'});
    const lines1430 = ical1430.toString().split('\r\n');
    const dtstart = lines1430.find(line => line.startsWith('DTSTART'));
    const dtend = lines1430.find(line => line.startsWith('DTEND'));
    expect(dtstart).toBe('DTSTART:20230615T143000');
    expect(dtend).toBe('DTEND:20230615T144500');
  });
});

test('yerushalmi-yomi', () => {
  const hd = new HDate(new Date(2022, 10, 15));
  const options: CalOptions = {
    start: hd,
    end: hd,
    noHolidays: true,
    dailyLearning: {yerushalmi: true},
    locale: 'ashkenazi',
  };
  const ev = HebrewCalendar.calendar(options)[0];
  expect(ev.getDesc()).toBe('Berakhot 2');
  const icalOpts: ICalOptions = {...options, dtstamp: 'X'};
  const ical = new IcalEvent(ev, icalOpts);
  const lines = ical.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Yerushalmi Yomi',
    'SUMMARY:Berakhos 2',
    'DTSTART;VALUE=DATE:20221115',
    'DTEND;VALUE=DATE:20221116',
    'UID:hebcal-20221115-40fb0520',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'LOCATION:Yerushalmi Yomi',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('sequence', () => {
  const ev = new TestEvent(new HDate(22, 'Iyyar', 5781));
  const icalEvent = new IcalEvent(ev, {sequence: 73, dtstamp: 'X'});
  const lines = icalEvent.toString().split('\r\n').slice(0, 5);
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'SEQUENCE:73',
    'CATEGORIES:Holiday',
    'SUMMARY:Test Event',
  ];
  expect(lines).toEqual(expected);
});

test('linkedEvent-no-memo', () => {
  const hd = new HDate(22, 'Iyyar', 5781);
  const ev1 = new HebrewDateEvent(hd);
  const ev2 = new Event(hd, 'Foo Bar Baaz', flags.USER_EVENT, {
    linkedEvent: ev1,
  });
  const icalEvent = new IcalEvent(ev2, {dtstamp: 'X'});
  const lines = icalEvent.toString().split('\r\n');
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Personal',
    'SUMMARY:Foo Bar Baaz',
    'DTSTART;VALUE=DATE:20210504',
    'DTEND;VALUE=DATE:20210505',
    'UID:hebcal-20210504-0401511f',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Event reminder',
    'TRIGGER:-P0DT12H0M0S',
    'END:VALARM',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('parsha-with-memo', () => {
  const ev = new ParshaEvent({
    hdate: new HDate(new Date(2023, 9, 21)),
    parsha: ['Noach'],
    il: false,
    chag: false,
    num: -1,
  });
  ev.memo = 'Hello World!\nTorah: Genesis 6:9-11:32';
  const icalEvent = new IcalEvent(ev, {});
  const lines = icalEvent.getLongLines();
  const description = findLine(lines, 'DESCRIPTION');
  expect(description).toBe('Hello World!\\nTorah: Genesis 6:9-11:32');
});

test('memo-from-options', () => {
  const ev = new ParshaEvent({
    hdate: new HDate(new Date(2023, 9, 21)),
    parsha: ['Noach'],
    il: false,
    chag: false,
    num: -1,
  });
  const lines = new IcalEvent(ev, {memo: 'Foo\nBar'}).getLongLines();
  expect(findLine(lines, 'DESCRIPTION')).toBe('Foo\\nBar');

  // options.memo wins over ev.memo
  ev.memo = 'Hello World!';
  const lines2 = new IcalEvent(ev, {memo: 'Foo Bar'}).getLongLines();
  expect(findLine(lines2, 'DESCRIPTION')).toBe('Foo Bar');
});

test('no-memo-no-description', () => {
  const ev = new ParshaEvent({
    hdate: new HDate(new Date(2023, 9, 21)),
    parsha: ['Noach'],
    il: false,
    chag: false,
    num: -1,
  });
  expect(
    findLine(new IcalEvent(ev, {}).getLongLines(), 'DESCRIPTION')
  ).toBeNull();
  ev.memo = '';
  expect(
    findLine(new IcalEvent(ev, {}).getLongLines(), 'DESCRIPTION')
  ).toBeNull();
});

test('parsha-apos', () => {
  const ev = new ParshaEvent({
    hdate: new HDate(8, 'Tishrei', 5784),
    parsha: ["Ha'azinu"],
    il: false,
    chag: false,
    num: -1,
  });
  const icalEvent = new IcalEvent(ev, {locale: 'en'});
  const lines = icalEvent.getLongLines();
  expect(findLine(lines, 'SUMMARY')).toBe('Parashat Ha’azinu');
});

test('empty-events', async () => {
  expect.assertions(1);
  try {
    return await icalEventsToString([], {});
  } catch (error) {
    return expect((error as RangeError).message).toMatch(
      'Events can not be empty'
    );
  }
});

test('url', async () => {
  const ev = new TestEvent(new HDate(22, 'Iyyar', 5781));
  const icalEvent = new IcalEvent(ev, {url: true, dtstamp: 'X'});
  const lines = icalEvent.getLongLines();
  const expected = [
    'BEGIN:VEVENT',
    'DTSTAMP:X',
    'CATEGORIES:Holiday',
    'SUMMARY:Test Event',
    'DTSTART;VALUE=DATE:20210504',
    'DTEND;VALUE=DATE:20210505',
    'UID:X',
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE',
    'CLASS:PUBLIC',
    'URL:https://www.hebcal.com/foobar?utm_source=ical&utm_medium=icalendar',
    'END:VEVENT',
  ];
  expect(lines).toEqual(expected);
});

test('prodid-locale-s', async () => {
  const ev = new TestEvent(new HDate(new Date(2021, 1, 13)));
  const ical = await eventsToIcalendar([ev], {locale: 's'});
  const lines = ical.split('\r\n');
  const prodid = findLine(lines, 'PRODID');
  expect(prodid).not.toBeNull();
  expect(prodid!.endsWith('//EN')).toBe(true);
});

test('prodid-locale-h', async () => {
  const ev = new TestEvent(new HDate(new Date(2021, 1, 13)));
  const ical = await eventsToIcalendar([ev], {locale: 'h'});
  const lines = ical.split('\r\n');
  const prodid = findLine(lines, 'PRODID');
  expect(prodid).not.toBeNull();
  expect(prodid!.endsWith('//HE')).toBe(true);
});

test('prodid-locale-bogus', async () => {
  const ev = new TestEvent(new HDate(new Date(2021, 1, 13)));
  const ical = await eventsToIcalendar([ev], {locale: 'bogus'});
  const lines = ical.split('\r\n');
  const prodid = findLine(lines, 'PRODID');
  expect(prodid).not.toBeNull();
  expect(prodid!.endsWith('//EN')).toBe(true);
});

test('prodid-locale-fr', async () => {
  const ev = new TestEvent(new HDate(new Date(2021, 1, 13)));
  const ical = await eventsToIcalendar([ev], {locale: 'fr'});
  const lines = ical.split('\r\n');
  const prodid = findLine(lines, 'PRODID');
  expect(prodid).not.toBeNull();
  expect(prodid!.endsWith('//FR')).toBe(true);
});

test('alarm-date-not-mutated', () => {
  const ev = new Event(
    new HDate(new Date(2024, 0, 15)),
    'Test',
    flags.USER_EVENT
  );
  const alarm = new Date(Date.UTC(2024, 0, 14, 17, 30, 45));
  ev.alarm = alarm;
  const ical = new IcalEvent(ev, {dtstamp: 'X'});
  expect(ical.getAlarm()).toBe('TRIGGER;VALUE=DATE-TIME:20240114T173000Z');
  expect(alarm.getUTCSeconds()).toBe(45);
});

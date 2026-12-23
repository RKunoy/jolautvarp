/*
 * Everything the radio says, apart from the printed ticket.
 * The ticket is in index.html, between "TICKET START" and "TICKET END".
 */
const CONFIG = {
  // The station that prints the ticket.
  gift: {
    at: 1973, // position on the dial, 500 to 2000
    audio: 'audio/gift.mp3',
    audioStart: 0, // seconds to skip, e.g. 45 to start at a chorus

    // Shown for a moment when the needle reaches the station
    name: 'Bíða. Lurta.',
    blurb: 'Steðga júst har...',

    // Shown while the ticket prints
    foundName: 'Støðin er funnin',
    foundBlurb: 'Gávan verður prentað...',
    foundHint: 'Gleðilig jól!',
  },

  // The joke stations. Keep them at least 80 apart on the dial.
  stations: [
    { at: 640, name: 'Sokkaútvarpið', blurb: 'Tólv tímar við gráum sokkum. Ongar lýsingar. Eingin gleði.' },
    { at: 900, name: 'Airfryer Gull', blurb: 'Í kvøld: eitt køksamboð, givið av kærleika.' },
    { at: 1180, name: 'Bensinstøðin FM', blurb: 'Feskar blómur, beint av bensinstøðini.' },
    { at: 1440, name: 'Gávukortið', blurb: '10% avsláttur av onkrum, tú ongantíð hevði keypt.' },
    { at: 1700, name: 'Útvarp Tøgn', blurb: '«Vóru vit ikki samd um ongar gávur í ár?»' },
  ],

  text: {
    switchOn: 'Tendra',
    switchOff: 'Sløkk',
    again: 'Umaftur',
    offName: 'Sløkt',
    offBlurb: 'Tað hevur bíðað eftir tær.',
    staticName: 'Kssshhhhh',
    staticBlurb: 'Einki uttan suð.',
    hintStart: 'Tendra fyri at byrja.',
    hintTurn: 'Snara knappin, ella drag fingurin eftir skalanum.',
    hintWrong: 'Ikki henda. Snara víðari.',
    hintFarRight: 'Okkurt veikt hoyrist heilt til høgru á skalanum.',
  },
};

// The game's songs, as stations (audio/radio.js plays them). Empty: a starter brings no songs. While it is empty the
// settings show no "Music"; with one station in it they do, and nothing else has to change.
//
// Where songs come from: C:/dev/Baldr/library/sounds/music (free ones, with their credits; C:/dev/Baldr/craft/music.md
// says how one is chosen), or made with the soundbox there. Robin chooses by ear, from three. A song is an MP3 of three
// minutes at most (about 2 MB) under public/audio/music/, with its author and licence in public/audio/CREDITS.md.
//
//   { id: 'rock', name: 'Radio Rock', tracks: [
//     { file: 'music/a-song.mp3', title: 'A Song', artist: 'Its Maker', seconds: 180 },
//   ] },
export const STATIONS = [];

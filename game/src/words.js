// The word bank: every word Wordfall can ask for, with the clue the player
// reads and the letters they must catch in order to spell it.

export const WORD_BANK = [
  { word: 'MOON', clue: 'It glows in the night sky' },
  { word: 'STAR', clue: 'It twinkles up above' },
  { word: 'RAIN', clue: 'It falls from grey clouds' },
  { word: 'WIND', clue: 'You feel it but cannot see it' },
  { word: 'BOOK', clue: 'Open it and read a story' },
  { word: 'FISH', clue: 'It swims and never blinks' },
  { word: 'BIRD', clue: 'It sings at dawn and flies' },
  { word: 'CAKE', clue: 'Blow out the candles on it' },
  { word: 'TREE', clue: 'It grows leaves every spring' },
  { word: 'FIRE', clue: 'It crackles and keeps you warm' },
  { word: 'GOLD', clue: 'Pirates bury it in chests' },
  { word: 'KING', clue: 'He wears the crown' },
  { word: 'SONG', clue: 'You hum it all day long' },
  { word: 'SHIP', clue: 'It sails across the sea' },
  { word: 'BEAR', clue: 'It sleeps all winter long' },
  { word: 'LION', clue: 'King of the jungle' },
  { word: 'SNOW', clue: 'White flakes that fall in winter' },
  { word: 'SAND', clue: 'It covers every beach' },
  { word: 'LEAF', clue: 'It falls from the tree in autumn' },
  { word: 'OCEAN', clue: 'Vast salty water, horizon to horizon' },
  { word: 'MUSIC', clue: 'Melody and rhythm together' },
  { word: 'LIGHT', clue: 'It chases the dark away' },
  { word: 'HEART', clue: 'It beats faster when you are in love' },
  { word: 'DREAM', clue: 'A movie your mind plays at night' },
  { word: 'CLOUD', clue: 'A fluffy white shape in the sky' },
  { word: 'STORM', clue: 'Thunder, lightning and wild rain' },
  { word: 'FLAME', clue: 'The tongue of a candle' },
  { word: 'APPLE', clue: 'One a day keeps the doctor away' },
  { word: 'BREAD', clue: 'Baked golden, best with butter' },
  { word: 'DANCE', clue: 'Move to the music' },
  { word: 'GHOST', clue: 'It says boo in the old house' },
  { word: 'MAGIC', clue: 'Abracadabra! A rabbit appears' },
  { word: 'PIANO', clue: 'Eighty-eight keys, black and white' },
  { word: 'RIVER', clue: 'It flows to the sea' },
  { word: 'SMILE', clue: 'Curve your lips upward' },
  { word: 'SUGAR', clue: 'Sweet crystals for your tea' },
  { word: 'TIGER', clue: 'Orange stripes, a mighty roar' },
  { word: 'WATER', clue: 'Drink it when you are thirsty' },
  { word: 'CANDY', clue: 'A sweet treat in a wrapper' },
  { word: 'PIZZA', clue: 'Cheesy slices, best shared' },
  { word: 'ROBOT', clue: 'It beeps and does what you program' },
  { word: 'SPACE', clue: 'Where the stars and planets live' },
  { word: 'CASTLE', clue: 'A king lives behind its walls' },
  { word: 'DRAGON', clue: 'It breathes fire and guards gold' },
  { word: 'FOREST', clue: 'A thousand trees standing together' },
  { word: 'GUITAR', clue: 'Six strings you strum' },
  { word: 'ISLAND', clue: 'Land all alone in the sea' },
  { word: 'JUNGLE', clue: 'Thick green wilds full of monkeys' },
  { word: 'LETTER', clue: 'You write it and post it with love' },
  { word: 'MARKET', clue: 'Stalls full of fruit and flowers' },
  { word: 'MONKEY', clue: 'It swings from branch to branch' },
  { word: 'PALACE', clue: 'A grand home fit for a queen' },
  { word: 'PIRATE', clue: 'Ahoy! He hunts for buried treasure' },
  { word: 'PLANET', clue: 'Earth is one of these' },
  { word: 'RAINBOW', clue: 'Colours arched across the sky' },
  { word: 'ROCKET', clue: 'It blasts off to the moon' },
  { word: 'SILENT', clue: 'Not a sound, not a whisper' },
  { word: 'SILVER', clue: 'A shiny metal, second to gold' },
  { word: 'SUNSET', clue: 'The sky turns orange at dusk' },
  { word: 'TRAVEL', clue: 'Pack a bag and see the world' },
  { word: 'WINTER', clue: 'Snow, scarves and hot cocoa' },
  { word: 'WIZARD', clue: 'He waves a wand and casts a spell' },
  { word: 'BANANA', clue: 'A yellow fruit monkeys love' },
  { word: 'CIRCUS', clue: 'Clowns, acrobats and a big top' },
  { word: 'DESERT', clue: 'Miles of sand under a burning sun' },
  { word: 'BALLOON', clue: 'It floats up if you let go' },
  { word: 'CAPTAIN', clue: 'He steers the ship' },
  { word: 'DOLPHIN', clue: 'A clever swimmer that leaps in waves' },
  { word: 'FIREFLY', clue: 'A tiny bug that glows at night' },
  { word: 'HARMONY', clue: 'Voices singing sweetly together' },
  { word: 'JOURNEY', clue: 'A long trip with a story to tell' },
  { word: 'LANTERN', clue: 'A light you carry through the dark' },
  { word: 'MELODY', clue: 'A tune you cannot stop humming' },
  { word: 'MYSTERY', clue: 'A puzzle nobody can solve yet' },
  { word: 'PENGUIN', clue: 'A bird in a tuxedo that cannot fly' },
  { word: 'POPCORN', clue: 'It pops at the movies' },
  { word: 'VOLCANO', clue: 'A mountain that erupts with lava' },
  { word: 'WHISPER', clue: 'Say it very, very quietly' },
  { word: 'SUNSHINE', clue: 'Warm golden light on your face' },
  { word: 'BIRTHDAY', clue: 'Cake, candles and one year older' },
];

/** How many words one game asks for. */
export const WORDS_PER_GAME = 5;

/**
 * Pick the words for one game: shuffle the bank with the game's RNG and
 * take the first WORDS_PER_GAME, shortest words first so the game warms up.
 */
export function pickGameWords(random) {
  const shuffled = [...WORD_BANK];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, WORDS_PER_GAME).sort((a, b) => a.word.length - b.word.length);
}

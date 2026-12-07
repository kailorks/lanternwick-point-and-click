// What happens when Pip looks at, uses, talks to or tries an item on each hotspot: the puzzles and
// every line of the script. The townsfolk read their memory (state.memory) so they bring up what
// Pip did earlier: the tea she brought, the bell she rang, the cat she petted.
import { ITEMS } from './items.js';
import { flag, has, recalls, remember, setFlag } from './state.js';

export const GOALS = {
  start: 'Find out why the last ferry has not left',
  warm: 'Bring Ansel something hot from Brindle\'s teahouse',
  flame: 'Find a lively flame for the harbor lamp',
  light: 'Light the harbor lamp with the glow-moths',
  done: 'The lamp burns. Board the ferry!',
};

/** Tasks counted in the journal, in story order. */
export const TASKS = ['metAnsel', 'gotDriftwood', 'stoveLit', 'gaveTea', 'gotMoths', 'lampLit'];

const line = (who, text) => ({ who, text });
const act = (fn) => ({ act: fn });

/** Pip thinks aloud about her next step: the H key. */
export function hintFor(s) {
  if (!flag(s, 'metAnsel')) return 'Ansel is waiting by his ferry. I should ask him what\'s wrong.';
  if (!flag(s, 'gotDriftwood')) return flag(s, 'gotHook') ? 'That driftwood in the canal... the boathook could reach it.' : 'Brindle needs wood, and something is floating in the canal. If only I had a long pole.';
  if (!flag(s, 'stoveLit')) return 'Brindle\'s stove is cold. The driftwood would burn nicely.';
  if (!flag(s, 'gaveTea')) {
    if (has(s, 'sweettea') && recalls(s, 'ansel', 'sweet')) return 'Ansel wants it bitter. Brindle can fix this cup.';
    return has(s, 'tea') || has(s, 'sweettea') ? 'Ansel\'s tea is ready. Better hand it over before it cools.' : 'The kettle sings. Brindle will brew for Ansel if I tell her how he takes it. His mug might say.';
  }
  if (!flag(s, 'hatchOpen')) return 'I have Ansel\'s key. The harbor lamp hatch should open now.';
  if (!flag(s, 'gotMoths')) {
    if (has(s, 'bait')) return 'A honeyed jar. The glow-moths up the tower will love it.';
    return 'A lively flame... the glow-moths in the bell tower! Moths take honey, says Brindle\'s chart. And they\'d need a jar.';
  }
  return 'The moths are glowing in their jar. Into the lamp with them!';
}

/** Left click on a hotspot with nothing in hand. */
export function useSpot(game, id) {
  const s = game.state;
  const say = (who, text) => game.run([line(who, text)]);
  switch (id) {
    case 'ansel': return game.run(talkToAnsel(game));
    case 'lamp':
      if (flag(s, 'lampLit')) return say('pip', 'It\'s burning! Brightest thing on the whole canal.');
      if (flag(s, 'hatchOpen')) return say('pip', 'The wick is dry and waiting. It needs a flame, a lively one.');
      return say('pip', 'The lamp hatch is locked tight. Ansel keeps the key.');
    case 'driftwood': return say('pip', 'A lump of driftwood, bobbing just out of reach. My arms are too short.');
    case 'boathook':
      return game.run([act(() => { setFlag(s, 'gotHook'); game.gain('boathook'); }), line('pip', 'A boathook! Long enough to fish things out of the canal.')]);
    case 'mossy': return game.run(petMossy(game));
    case 'mug': return lookSpot(game, id);
    case 'notice': return lookSpot(game, id);
    case 'brindle': return game.run(talkToBrindle(game));
    case 'stove':
      if (flag(s, 'stoveLit')) return say('brindle', 'Mind your scarf, dear, she\'s roaring now.');
      return say('brindle', 'Cold as a frog\'s doorstep. Bring me something to burn and I\'ll brew whatever you like.');
    case 'cakes':
      if (!flag(s, 'stoveLit')) return say('brindle', 'Ah-ah! Those are for paying guests. Warm my stove and we\'ll talk.');
      return game.run([line('brindle', 'Go on, take one. You brought the wood, you\'ve earned it.'), act(() => { setFlag(s, 'gotCake'); game.gain('cake'); })]);
    case 'chart': case 'window': case 'view': case 'ferry': case 'folk': case 'garland': case 'shelves': case 'teapot': case 'moon': return lookSpot(game, id);
    case 'gull': return game.run([act(() => game.sfx('nope')), line('pip', 'Shoo! ...It opens the other eye. That’s all I get.')]);
    case 'bell': return game.run(ringBell(game));
    case 'moths':
      if (has(s, 'jar')) return say('pip', 'They flutter round the jar but won\'t go in. It needs something sweet inside.');
      return say('pip', 'Glow-moths! A whole swarm, and not one will land on my hand. They need a reason to come.');
    case 'jar':
      return game.run([act(() => { setFlag(s, 'gotJar'); game.gain('jar'); }), line('pip', 'An old lamplighter\'s jar with holes in the lid. Perfect for something small and bright.')]);
    default: return undefined;
  }
}

/** Right click: Pip describes what she sees. */
export function lookSpot(game, id) {
  const s = game.state;
  const looks = {
    ansel: 'Ansel the heron. He has ferried Lanternwick for forty years and complained about the fog for all of them.',
    lamp: flag(s, 'lampLit') ? 'Moth-light, gold and humming. The fog is backing away from it.' : 'The harbor lamp. Dark for the first time on a Night of Returning.',
    driftwood: 'Driftwood. Soggy outside, but the middle looks dry as a biscuit.',
    boathook: 'A boathook leaning on the crates. Nobody will mind if I borrow it.',
    mossy: recalls(s, 'mossy', 'petted') ? 'Mossy, warm and smug. She remembers my chin scratches.' : 'Mossy, the canal cat, asleep on the warmest barrel.',
    mug: 'Ansel\'s mug. "NO HONEY" is painted on it in big red letters. He means it.',
    notice: '"NIGHT OF RETURNING. The last ferry sails when the harbor lamp burns." Someone drew a little moth in the corner.',
    toTeahouse: 'Brindle\'s teahouse. The only warm window on the dock.',
    toTower: 'The steps up to the bell tower. Sixty-one of them. I counted once.',
    brindle: 'Brindle, toad of the teahouse. She knows how everyone in Lanternwick takes their tea.',
    stove: flag(s, 'stoveLit') ? 'Roaring now. The kettle is singing.' : 'The stove is stone cold. Not a stick of wood beside it.',
    cakes: 'Honey cakes under a glass dome. Sticky, golden, still warm.',
    chart: 'WHO TAKES WHAT. Mossy: cream. Ansel: three question marks. And at the bottom: "Moths... honey!"',
    window: flag(s, 'lampLit') ? 'The harbor lamp glows through the round window like a second moon.' : 'Through the round window, the harbor lamp is a dark smudge in the fog.',
    toDock: 'Back out into the fog.',
    bell: 'The old bronze bell. Grandmother rang it every Night of Returning.',
    moths: 'Glow-moths, circling the hook where the tower lantern used to hang. Each one is a tiny warm light.',
    jar: 'An empty jar on the windowsill, lid full of holes.',
    view: 'All of Lanternwick below me, every window lit... and one dark spot by the canal. The harbor lamp.',
    toDockFromTower: 'The stairs back down to the dock.',
    ferry: 'The Margaret. Ansel named her for his wife. He never says more than that, and nobody asks.',
    garland: flag(s, 'lampLit') ? 'Every lantern in Lanternwick is lit now. Every single one.' : 'Paper lanterns for the Night of Returning. They all lead to the one lamp that is dark.',
    gull: 'A gull with one eye open, guarding nothing in particular.',
    folk: flag(s, 'lampLit') ? 'The whole quay is cheering. Somebody is waving a scarf as red as mine.' : 'Half of Lanternwick is out on the far quay with lanterns, waiting for the ferry to bring someone home.',
    shelves: 'Forty jars of tea, each labelled in Brindle’s curly hand. One just says "FOR SAD DAYS".',
    teapot: flag(s, 'stoveLit') ? 'The blue teapot, warm now and smelling of smoke and black leaves.' : 'The blue teapot. Cold, like everything else in here tonight.',
    moon: 'Grandmother said the moon is a lamp somebody forgot to blow out.',
  };
  if (id.startsWith('item:')) {
    const item = id.slice(5);
    return game.run([line('pip', ITEMS[item].look)]);
  }
  if (id === 'mug') setFlag(s, 'readMug');
  if (id === 'chart') setFlag(s, 'readChart');
  return game.run([line('pip', looks[id] ?? 'Nothing special.')]);
}

/** An item from the strip used on a hotspot. */
export function useItemOn(game, item, id) {
  const s = game.state;
  const say = (who, text) => game.run([line(who, text)]);
  const key = `${item}>${id}`;
  switch (key) {
    case 'boathook>driftwood':
      return game.run([
        act(() => game.sfx('splash')),
        line('pip', 'Hook... and pull! Got it. Soggy outside, dry as a biscuit within.'),
        act(() => { setFlag(s, 'gotDriftwood'); game.gain('driftwood'); }),
      ]);
    case 'driftwood>stove':
      return game.run([
        act(() => { game.lose('driftwood'); setFlag(s, 'stoveLit'); remember(s, 'brindle', 'wood'); game.sfx('fire'); }),
        line('brindle', 'Oh, bless you, Pip! Driftwood burns sweetest of all.'),
        ...teaChoice(game),
      ]);
    case 'tea>ansel': return game.run(giveTea(game));
    case 'sweettea>ansel':
      return game.run([
        line('ansel', 'Honey? In my tea?'),
        act(() => remember(s, 'ansel', 'sweet')),
        line('ansel', 'Honey is for moths, child. Take it back to Brindle. Bitter. Always bitter.'),
      ]);
    case 'sweettea>brindle':
      return game.run([
        line('brindle', recalls(s, 'brindle', 'sentBack') ? 'Back again?' : 'Sent you back, did he? Old grump.'),
        act(() => { remember(s, 'brindle', 'sentBack'); game.lose('sweettea'); game.gain('tea'); }),
        line('brindle', 'Bitter it is. Black as his coat, not a drop of honey.'),
      ]);
    case 'key>lamp':
      if (flag(s, 'hatchOpen')) return say('pip', 'The hatch is already open.');
      return game.run([act(() => { setFlag(s, 'hatchOpen'); game.lose('key'); game.sfx('click'); }), line('pip', 'Click! The hatch swings open. The wick is dry and waiting for a flame. I’ll leave the key in the lock for Ansel.')]);
    case 'moths>lamp':
      if (!flag(s, 'hatchOpen')) return say('pip', 'The moths can\'t get in. The lamp hatch is still locked.');
      return game.run(finale(game));
    case 'bait>moths': case 'cake>moths':
      if (item === 'cake') return say('pip', 'They swarm the cake, then flit off again. I need something to keep them in.');
      return game.run([
        act(() => { game.lose('bait'); setFlag(s, 'gotMoths'); game.gain('moths'); game.sfx('shimmer'); game.setGoal('light'); }),
        line('pip', 'One by one they drift into the honeyed jar... it glows like a little sun!'),
      ]);
    case 'jar>moths': return say('pip', 'They circle the empty jar and lose interest. It needs something sweet inside.');
    case 'cake>mossy': return say('pip', 'Mossy sniffs the honey cake and sneezes. Not a cat thing, apparently.');
    case 'tea>brindle': return say('brindle', 'That one\'s for Ansel, dear. Off you go before it cools.');
    case 'moths>ansel': return say('ansel', 'Not for me, Pip. For the lamp! Quick, before they get bored.');
    case 'driftwood>lamp': return say('pip', 'Wood won\'t fit in a lamp. It needs a flame, not fuel.');
    case 'boathook>lamp': return say('pip', 'Poking it won\'t light it.');
    case 'boathook>ansel': return say('ansel', 'Mind the beak with that thing.');
    case 'boathook>mossy': return say('pip', 'I am not poking Mossy with a boathook. She would never forgive me.');
    case 'cake>ansel':
      return say('ansel', recalls(s, 'ansel', 'sweet') ? 'Honey again? Pip. We have talked about this.' : 'A honey cake? I am a heron, child. Something up in the tower might want it, though.');
    case 'cake>brindle': return say('brindle', 'Keep it, dear, it\'s yours. The glow-moths up the bell tower go silly for my honey cakes.');
    case 'driftwood>ansel': return say('ansel', 'Firewood is no use to me. Brindle\'s stove has been cold all evening.');
    case 'driftwood>mossy': return say('pip', 'Mossy bats the driftwood once, then decides it is beneath her.');
    case 'jar>ansel': return say('ansel', 'An empty jar. Fill it with something bright and you might have yourself a lantern.');
    case 'jar>brindle': return say('brindle', 'Moth jars, we called those when I was a tadpole. A bit of honey inside, and in they go.');
    case 'key>ansel': return say('ansel', 'No, you keep it until the lamp is lit. My wings shake too much for that little lock now.');
    case 'tea>mossy': case 'sweettea>mossy': return say('pip', 'Mossy sniffs the tea and walks away looking insulted.');
    case 'bait>mossy': return say('pip', 'Mossy licks a little honey off the rim. Hey! That is for the moths.');
    case 'moths>mossy': return say('pip', 'Mossy\'s eyes go huge and round. I hold the jar up high, out of reach.');
    case 'moths>brindle': return say('brindle', 'Oh, look at them glow! Now go on, dear, the lamp, the lamp!');
    default:
      return say('pip', `Use the ${ITEMS[item].name.toLowerCase()} there? I can't see how that would help.`);
  }
}

/** Two items from the strip used together. */
export function combineItems(game, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'cake+jar') {
    return game.run([
      act(() => { game.lose('cake'); game.lose('jar'); game.gain('bait'); }),
      line('pip', 'I crumble the honey cake into the jar. Sticky fingers... but moths love honey.'),
    ]);
  }
  return game.run([line('pip', 'Those two don\'t go together.')]);
}

function talkToAnsel(game) {
  const s = game.state;
  if (!flag(s, 'metAnsel')) {
    return [
      line('ansel', 'Evening, Pip. Fog\'s thick as porridge tonight.'),
      line('ansel', 'The Margaret won\'t cast off till the harbor lamp burns. Can\'t steer home on hope alone.'),
      line('pip', 'Who comes home on the last ferry?'),
      line('ansel', 'Whoever the fog lets go of. Your grandmother used to say that.'),
      { choices: [
        { text: 'I\'ll light the lamp for you!', then: [line('pip', 'I\'ll light the lamp for you!'), act(() => remember(s, 'ansel', 'promised')), line('ansel', 'Brave. Then warm an old bird first: my wings shake too much to hand over a key.')] },
        { text: 'Why not light it yourself?', then: [line('pip', 'Why not light it yourself?'), act(() => remember(s, 'ansel', 'cheeky')), line('ansel', 'Cheeky. My wings shake when I\'m cold. Bring me something hot and we\'ll see.')] },
      ] },
      act(() => { setFlag(s, 'metAnsel'); game.setGoal('warm'); }),
    ];
  }
  if (flag(s, 'lampLit')) return [line('ansel', 'Climb aboard, Pip. The fog is giving them back.')];
  if (flag(s, 'gaveTea')) {
    if (recalls(s, 'ansel', 'bell')) return [line('ansel', 'Heard you on the bell. Your grandmother rang it just like that: too hard, and grinning.')];
    return [line('ansel', 'The hatch sticks. And whatever flame you find, make it a lively one.')];
  }
  if (recalls(s, 'ansel', 'sweet')) return [line('ansel', 'Bitter, Pip. Not a lick of honey. You\'ll get it right.')];
  if (recalls(s, 'ansel', 'bell')) return [line('ansel', 'Was that you on the bell? Shook the gulls off every roof. Still cold, though.')];
  if (recalls(s, 'ansel', 'cheeky')) return [line('ansel', 'Still cold. Still dark. Still waiting on you, cheeky one.')];
  return [line('ansel', 'Still cold, still dark. Brindle\'s stove is the only warm one in town.')];
}

function giveTea(game) {
  const s = game.state;
  const steps = [
    act(() => { game.lose('tea'); setFlag(s, 'gaveTea'); remember(s, 'ansel', 'bitter'); }),
    line('ansel', 'Bitter. Black. Not a drop of honey...'),
    line('ansel', recalls(s, 'ansel', 'sweet') ? 'Bitter this time. I haven’t forgotten that honeyed cup you brought me, Pip. That counts twice.' : 'You listened, Pip. Most folk don\'t.'),
  ];
  if (recalls(s, 'mossy', 'petted')) steps.push(line('ansel', 'Mossy trusts you, too. She trusts nobody.'));
  steps.push(
    line('ansel', 'Here: my key to the lamp hatch. Your grandmother\'s hands held it last, before mine.'),
    act(() => { game.gain('key'); game.setGoal('flame'); }),
  );
  return steps;
}

function teaChoice(game) {
  const s = game.state;
  return [
    line('brindle', 'There, the kettle\'s singing! Now, who\'s the cup for?'),
    { choices: [
      { text: flag(s, 'readMug') ? 'Ansel. Bitter: his mug says NO HONEY.' : 'Ansel. Bitter, no honey.', then: [
        line('pip', 'For Ansel. Bitter, not a drop of honey.'),
        act(() => { remember(s, 'brindle', 'ansel-bitter'); game.gain('tea'); }),
        line('brindle', 'You know him better than his own mother did. Take a honey cake for yourself, too.'),
        act(() => { if (!flag(s, 'gotCake')) { setFlag(s, 'gotCake'); game.gain('cake'); } }),
      ] },
      { text: 'Ansel. With lots of honey!', then: [
        line('pip', 'For Ansel! With lots and lots of honey.'),
        act(() => game.gain('sweettea')),
        line('brindle', 'Honey for Ansel? Well... you know best, dear.'),
      ] },
    ] },
  ];
}

function talkToBrindle(game) {
  const s = game.state;
  if (!flag(s, 'stoveLit')) {
    if (recalls(s, 'brindle', 'met')) return [line('brindle', 'Still no wood, dear? Try the canal. Things wash up.')];
    return [
      line('brindle', 'Pip! Come in out of the fog, dear.'),
      act(() => remember(s, 'brindle', 'met')),
      line('brindle', 'Can\'t offer you tea, mind. Stove\'s gone cold, and I\'ve not a stick of wood left.'),
    ];
  }
  if (!flag(s, 'gaveTea') && !has(s, 'tea') && !has(s, 'sweettea')) return teaChoice(game);
  if (has(s, 'sweettea') && recalls(s, 'ansel', 'sweet')) {
    return [
      line('brindle', 'He sent it back, didn\'t he? Old grump. Hand it here.'),
      act(() => { remember(s, 'brindle', 'sentBack'); game.lose('sweettea'); game.gain('tea'); }),
      line('brindle', 'Bitter it is. Black as his coat, not a drop of honey.'),
    ];
  }
  if (flag(s, 'gaveTea')) return [line('brindle', recalls(s, 'brindle', 'sentBack') ? 'Got it right the second time. That\'s how all the best recipes go.' : 'Did he drink it? Ha! He\'ll be humming by midnight.')];
  return [line('brindle', 'Off you go, before it cools!')];
}

function petMossy(game) {
  const s = game.state;
  const again = recalls(s, 'mossy', 'petted');
  return [
    act(() => { remember(s, 'mossy', 'petted'); game.mossyAwake = game.t + 3; game.sfx('purr'); }),
    line('mossy', again ? 'Mrrp! (She remembers the last scratch and headbutts your hand.)' : 'Mrrrrrr... (Mossy stretches and purrs like a little engine.)'),
  ];
}

function ringBell(game) {
  const s = game.state;
  const first = !recalls(s, 'ansel', 'bell');
  return [
    act(() => { remember(s, 'ansel', 'bell'); game.bellSwing = game.t + 2.5; game.sfx('bell'); }),
    line('pip', first ? 'BONNNG! The whole tower hums. Down on the dock, someone looks up.' : 'BONNNG! Again! The moths swirl like sparks.'),
  ];
}

function finale(game) {
  const s = game.state;
  const steps = [
    act(() => { game.lose('moths'); setFlag(s, 'lampLit'); game.sfx('success'); game.setGoal('done'); }),
    line('pip', 'Go on, little ones. Light it up!'),
    line('ansel', 'There she is. Brightest she\'s burned in forty years.'),
  ];
  if (recalls(s, 'ansel', 'sweet')) steps.push(line('ansel', 'From a girl who tried to sweeten me with honey, no less.'));
  if (recalls(s, 'ansel', 'bell')) steps.push(line('ansel', 'And that bell you rang: half the town is on their doorsteps now.'));
  steps.push(line('ansel', 'Climb aboard, Pip. Let\'s see who the fog gives back.'), act(() => game.finish()));
  return steps;
}

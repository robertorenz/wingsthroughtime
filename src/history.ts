/**
 * The real history of every aircraft in the hangar. Figures and stories were checked against the
 * English Wikipedia articles named in `wiki` in December 2026.
 */
export interface History {
  maker: string;
  country: string;
  role: string;
  /** The version the figures are for. */
  mark: string;
  flew: string;
  built: string;
  crew: string;
  engine: string;
  /** 0 when it never flew fast enough for anyone to know. */
  kmh: number;
  /** What `kmh` is, unless it is the top speed. */
  pace?: 'Cruising speed' | 'Estimated speed' | 'Speed in orbit';
  mach?: number;
  /** Wingspan in metres. */
  span: number;
  story: [string, string];
  facts: string[];
  wiki: string;
}

export const HISTORY: Record<string, History> = {
  // ------------------------------------------------------------------ World War I
  eindecker: {
    maker: 'Fokker', country: 'Germany', role: 'Fighter', mark: 'E.III', flew: '1915', built: '249', crew: '1',
    engine: 'Oberursel U.I rotary, 100 hp', kmh: 140, span: 9.52, wiki: 'Fokker_E.III',
    story: [
      'Before this aeroplane, pilots had no good way of shooting forwards: the propeller was in the way. The Eindecker ("one-wing") carried a synchroniser that let its machine gun fire between the turning blades, so the pilot could simply point the whole aircraft at the target.',
      'From the summer of 1915 it caused such losses that the Allies called the period the "Fokker Scourge". It ended in early 1916, when new fighters such as the Airco DH.2 arrived.',
    ],
    facts: ['Max Immelmann and Oswald Boelcke, the first famous German aces, made their names in it.', 'It had no ailerons. To roll, the pilot bent the whole wing with cables.'],
  },
  camel: {
    maker: 'Sopwith', country: 'United Kingdom', role: 'Fighter', mark: 'F.1', flew: 'December 1916', built: '5,490', crew: '1',
    engine: 'Clerget 9B rotary, 130 hp', kmh: 182, span: 8.53, wiki: 'Sopwith_Camel',
    story: [
      'Camels were credited with 1,294 enemy aircraft, more than any other Allied fighter of the war. Engine, guns, fuel and pilot were all packed into the front seven feet, which made it wonderfully quick to turn.',
      'It was also dangerous to its own pilots. The heavy spinning engine pulled the nose about, and many beginners crashed on take-off. Those who mastered it had one of the best dogfighters in the sky.',
    ],
    facts: ['The name comes from the metal "hump" over the gun breeches. It was never official.', 'Because of the spinning engine it turned right much faster than left.'],
  },
  dr1: {
    maker: 'Fokker', country: 'Germany', role: 'Fighter', mark: 'Dr.I', flew: 'July 1917', built: '320', crew: '1',
    engine: 'Oberursel Ur.II rotary, 110 hp', kmh: 180, span: 7.19, wiki: 'Fokker_Dr.I',
    story: [
      'Germany was so impressed by the Sopwith Triplane that its makers rushed to build three-winged fighters of their own. Fokker\'s climbed superbly and turned tightly, but it was slower than the Allied fighters it met.',
      'It is remembered for one pilot: Manfred von Richthofen, the Red Baron, who was killed in his red triplane on 21 April 1918. In late 1917 the type had been grounded after wing failures blamed on poor workmanship.',
    ],
    facts: ['Only 19 of the Red Baron\'s 80 victories were scored in a triplane.', 'No complete original survives. One of Richthofen\'s was in a Berlin museum until bombs destroyed it in World War II.'],
  },
  albatros: {
    maker: 'Albatros', country: 'Germany', role: 'Fighter', mark: 'D.III, German-built', flew: 'August 1916', built: '1,866', crew: '1',
    engine: 'Mercedes D.IIIa, 170 hp', kmh: 175, span: 9.05, wiki: 'Albatros_D.III',
    story: [
      'With two machine guns and a smooth plywood body, the D.III ruled the Western Front in the spring of 1917. The Royal Flying Corps lost so many aircraft that it remembered the month as "Bloody April".',
      'Its narrow lower wing was borrowed from the French Nieuport, and so was the Nieuport\'s weakness: it could twist and crack in a fast dive. Richthofen himself landed one with a cracked wing in January 1917.',
    ],
    facts: ['British airmen called it the "V-strutter", after the V-shaped struts between its wings.', 'The versions built in Austria were stronger. Poland flew them until 1923.'],
  },
  spad: {
    maker: 'SPAD', country: 'France', role: 'Fighter', mark: 'S.XIII', flew: 'April 1917', built: '8,472', crew: '1',
    engine: 'Hispano-Suiza 8B V8, 200 hp', kmh: 211, span: 8.25, wiki: 'SPAD_S.XIII',
    story: [
      'The French ace Georges Guynemer wrote to SPAD\'s designer to complain that his old fighter was no longer a match for the enemy. The answer was the S.XIII: faster, stronger and with two guns.',
      'It did not turn as tightly as its rivals, but it could dive away from almost anything. René Fonck, the highest-scoring Allied ace with 75 victories, flew it, and so did America\'s Eddie Rickenbacker, who had 26.',
    ],
    facts: ['The Italian ace Francesco Baracca flew SPADs with a prancing black horse on the side. Enzo Ferrari later put that horse on his cars.'],
  },
  soptri: {
    maker: 'Sopwith', country: 'United Kingdom', role: 'Fighter', mark: 'Triplane, Clerget 9B', flew: 'May 1916', built: '147', crew: '1',
    engine: 'Clerget 9B rotary, 130 hp', kmh: 188, span: 8.08, wiki: 'Sopwith_Triplane',
    story: [
      'Three narrow wings gave the pilot a better view and the aircraft a tremendous climb. The Royal Naval Air Service took it to France at the end of 1916, and it soon outclassed what the Germans had.',
      'Only 147 were built, yet it alarmed the enemy so much that German and Austrian makers produced 34 different triplane prototypes. The best known became the Fokker Dr.I.',
    ],
    facts: ['The "Black Flight" of 10 Naval Squadron claimed 87 German aircraft in three months. Its leader Raymond Collishaw flew one called Black Maria.', 'Pilots called it the Tripehound.'],
  },
  bristol: {
    maker: 'Bristol', country: 'United Kingdom', role: 'Two-seat fighter', mark: 'F.2B', flew: 'September 1916', built: '5,329', crew: '2',
    engine: 'Rolls-Royce Falcon III V12, 275 hp', kmh: 198, span: 11.96, wiki: 'Bristol_F.2_Fighter',
    story: [
      'Its first patrol was a disaster. On 5 April 1917 six Bristols met five Albatros fighters led by Richthofen, and four of the six were shot down. The crews had held formation and relied on the gunners in the back, as they had been taught.',
      'Then pilots tried something else: flying it like a small fighter, with the gunner as a bonus. It turned out to be fast, tough and agile, and became one of the most successful aircraft of the war.',
    ],
    facts: ['The Canadian Andrew McKeever claimed 30 victories in it by the end of 1917.', 'The "Brisfit" served the RAF until 1932.'],
  },
  d7: {
    maker: 'Fokker', country: 'Germany', role: 'Fighter', mark: 'D.VII, Mercedes engine', flew: 'January 1918', built: 'About 3,300', crew: '1',
    engine: 'Mercedes D.III, 160 hp', kmh: 189, span: 8.9, wiki: 'Fokker_D.VII',
    story: [
      'Many think this was the best fighter of the war. It was easy to fly, and it could hang on its propeller to shoot at an enemy from below without stalling. People said it could turn a mediocre pilot into a good one and a good pilot into an ace.',
      'Richthofen tested the prototype, asked for changes and then praised it as the best in the contest. He died days before it reached the front.',
    ],
    facts: ['It has the honour of being named in the Armistice, which demanded that Germany hand over every D.VII.', 'Anthony Fokker smuggled many of them into the Netherlands by train.'],
  },

  // ------------------------------------------------------------------ Between the wars
  p26: {
    maker: 'Boeing', country: 'United States', role: 'Fighter', mark: 'P-26A', flew: 'March 1932', built: '151', crew: '1',
    engine: 'Pratt & Whitney R-1340 Wasp, 600 hp', kmh: 377, span: 8.5, wiki: 'Boeing_P-26_Peashooter',
    story: [
      'The Peashooter stands between two ages. It was America\'s first all-metal production fighter and its first monoplane fighter, yet it still had an open cockpit, fixed wheels and wires holding up the wings. No later US Army fighter had any of those.',
      'By 1941 it was hopelessly out of date, but Filipino pilots led by Captain Jesús Villamor still took theirs up against Japanese Zeros, and claimed four victories.',
    ],
    facts: ['The tall headrest was added to protect the pilot if the aircraft turned over on landing.', 'Guatemala flew its last ones until 1956.'],
  },
  gladiator: {
    maker: 'Gloster', country: 'United Kingdom', role: 'Fighter', mark: 'Mk I', flew: 'September 1934', built: '747', crew: '1',
    engine: 'Bristol Mercury IX, 830 hp', kmh: 407, span: 9.83, wiki: 'Gloster_Gladiator',
    story: [
      'This was Britain\'s last biplane fighter and its first with a closed cockpit. It entered service in 1937, only a year before the Spitfire, so it was old-fashioned almost at once.',
      'It fought all the same, in Norway, Greece, the desert and over Malta. South African ace Pat Pattle scored 15 of his victories in one.',
    ],
    facts: ['The story that three Gladiators called Faith, Hope and Charity defended Malta alone is a myth. There were more, and the names came later.', 'Roald Dahl, who wrote Charlie and the Chocolate Factory, was a Gladiator pilot.'],
  },
  i16: {
    maker: 'Polikarpov', country: 'Soviet Union', role: 'Fighter', mark: 'Type 24', flew: 'December 1933', built: '10,292', crew: '1',
    engine: 'Shvetsov M-63 radial, 1,100 hp', kmh: 489, span: 9, wiki: 'Polikarpov_I-16',
    story: [
      'When other air forces were still buying biplanes, the Soviet Union had this: the first fighter in service with a single unbraced low wing and wheels that folded away. In the mid-1930s nothing else was so modern.',
      'It fought in Spain, in China, against Japan in Mongolia and against Finland. By 1941 German fighters had overtaken it, but it had to hold the line until better ones were ready.',
    ],
    facts: ['In Spain its friends called it Mosca (the fly), and its enemies called it Rata (the rat).', 'The pilot wound the wheels up by hand with a crank.'],
  },

  // ------------------------------------------------------------------ World War II
  spitfire: {
    maker: 'Supermarine', country: 'United Kingdom', role: 'Fighter', mark: 'Mk I', flew: 'March 1936', built: 'More than 20,300', crew: '1',
    engine: 'Rolls-Royce Merlin II V12, 1,030 hp', kmh: 583, span: 11.23, wiki: 'Supermarine_Spitfire',
    story: [
      'Its thin, curved wing made the Spitfire fast and beautiful at the same time. In the Battle of Britain in 1940 it generally took on the German fighters while the more numerous Hurricane flew more of the missions.',
      'It was the only British fighter built from the first day of the war to the last. The final versions had twice the engine power of the first.',
    ],
    facts: ['Its designer, R. J. Mitchell, died of cancer in 1937, aged 42. He never saw it go to war.', 'Mitchell is said to have called Spitfire "just the sort of bloody silly name they would choose".'],
  },
  catalina: {
    maker: 'Consolidated', country: 'United States', role: 'Flying boat', mark: 'PBY-5A', flew: 'March 1935', built: '3,308', crew: '8',
    engine: '2 × Pratt & Whitney Twin Wasp, 1,200 hp each', kmh: 315, span: 31.7, wiki: 'Consolidated_PBY_Catalina',
    story: [
      'The Catalina was slow, but it could stay in the air for most of a day, land on the sea and look for almost anything. It hunted submarines, laid mines, carried supplies and rescued airmen from the water.',
      'A Catalina found the German battleship Bismarck in May 1941. Another spotted the Japanese fleet on its way to Midway in June 1942.',
    ],
    facts: ['In 1945 one landed in high seas to save 56 men from the cruiser Indianapolis. When the cabin was full, the crew tied sailors to the wings.', 'Qantas flew them across the Indian Ocean for up to 32 hours. Passengers saw the sun rise twice.'],
  },
  bf109: {
    maker: 'Messerschmitt', country: 'Germany', role: 'Fighter', mark: 'Bf 109 E', flew: 'May 1935', built: '34,248', crew: '1',
    engine: 'Daimler-Benz DB 601 V12, about 1,100 hp', kmh: 560, span: 9.87, wiki: 'Messerschmitt_Bf_109',
    story: [
      'No fighter has ever been built in greater numbers. It first fought in the Spanish Civil War and was still in production when Germany surrendered in 1945.',
      'In the Battle of Britain it was an even match for the Spitfire, but it carried too little fuel to stay with the bombers over England for long. Its narrow wheels also made it tricky on the ground.',
    ],
    facts: ['The first prototype flew with a British Rolls-Royce engine, because the German ones were not ready.', 'Erich Hartmann, the highest-scoring ace in history with 352 victories, flew it.'],
  },
  he111: {
    maker: 'Heinkel', country: 'Germany', role: 'Bomber', mark: 'H-16', flew: 'February 1935', built: 'About 6,500', crew: '5',
    engine: '2 × Junkers Jumo 211 V12, about 1,300 hp each', kmh: 440, span: 22.6, wiki: 'Heinkel_He_111',
    story: [
      'Germany was not allowed to have bombers in the early 1930s, so this one was developed under the cover of a civil transport. A dozen really were built as airliners.',
      'It did well in Spain and at the start of the war. In the Battle of Britain its few guns could not keep fighters away, but with nothing to replace it, it served to the end as a bomber, torpedo carrier and transport.',
    ],
    facts: ['Two were joined wing to wing, with a fifth engine in the middle, to tow giant gliders.', 'Spain went on building its own version after the war.'],
  },
  zero: {
    maker: 'Mitsubishi', country: 'Japan', role: 'Carrier fighter', mark: 'A6M2 Model 21', flew: 'April 1939', built: '10,939', crew: '1',
    engine: 'Nakajima Sakae 12 radial, 940 hp', kmh: 533, span: 12, wiki: 'Mitsubishi_A6M_Zero',
    story: [
      'The Zero could out-turn every fighter it met, and it could fly more than 2,600 km. In 1941 it kept appearing in places where the Allies thought no Japanese fighter could reach.',
      'The price was protection: to save weight it had almost no armour. Allied pilots learned never to turn with it, but to dive, shoot and climb away. By 1943 newer American fighters had the upper hand.',
    ],
    facts: ['The name comes from its year of service, 1940. That was 2600 in the Japanese imperial calendar, and it was named after the last digit.', 'In 1942 the Americans recovered an almost intact Zero in Alaska and used it to learn its weaknesses.'],
  },
  stuka: {
    maker: 'Junkers', country: 'Germany', role: 'Dive bomber', mark: 'Ju 87 B', flew: 'September 1935', built: 'About 6,000', crew: '2',
    engine: 'Junkers Jumo 211 V12, 1,200 hp', kmh: 383, span: 13.8, wiki: 'Junkers_Ju_87',
    story: [
      'Stuka is short for the German word for dive bomber. It dived almost straight down at its target, which made it far more accurate than bombers of the time, and it led the attacks on Poland and France.',
      'It was slow and nearly helpless against fighters. Over Britain in 1940 it needed a heavy escort, so it was moved to fronts where the sky was safer.',
    ],
    facts: ['The famous wail came from sirens on the wheel legs. They slowed the aircraft by 20 to 25 km/h.', 'It could pull itself out of the dive, in case the pilot had blacked out.', 'Films still use its siren as the sound of any crashing aeroplane.'],
  },
  p40: {
    maker: 'Curtiss', country: 'United States', role: 'Fighter', mark: 'P-40E', flew: 'October 1938', built: '13,738', crew: '1',
    engine: 'Allison V-1710 V12, 1,240 hp', kmh: 581, span: 11.37, wiki: 'Curtiss_P-40_Warhawk',
    story: [
      'The P-40 was never the best fighter of its day, but it was sturdy, it dived well and it was there when it was needed: in North Africa, the Soviet Union, the Pacific and China.',
      'It is best known for the Flying Tigers, American volunteers who fought for China. Their records claim 297 enemy aircraft destroyed in about six months, for four of their own lost in air combat.',
    ],
    facts: ['The shark mouth was a copy of a copy. The Tigers saw it in a picture of RAF P-40s in Africa, and the RAF had taken it from German Bf 110s.', 'Only the Mustang and the Thunderbolt were built in greater numbers among US fighters.'],
  },
  p38: {
    maker: 'Lockheed', country: 'United States', role: 'Fighter', mark: 'P-38L', flew: 'January 1939', built: '10,037', crew: '1',
    engine: '2 × Allison V-1710 V12, 1,600 hp each', kmh: 666, span: 15.85, wiki: 'Lockheed_P-38_Lightning',
    story: [
      'Two engines, two tails and the pilot in a pod between them: nothing else looked like it. With all its guns in the nose, it could hit targets much farther away than fighters with guns in the wings.',
      'It was at its best over the Pacific, where long range and a spare engine mattered. In April 1943, P-38s flew a very long way over the sea to shoot down Admiral Yamamoto, who had planned the attack on Pearl Harbor.',
    ],
    facts: ['America\'s top ace, Richard Bong, scored all 40 of his victories in P-38s.', 'Antoine de Saint-Exupéry, who wrote The Little Prince, vanished in one in 1944. Its wreck was recovered from the Mediterranean in 2003.', 'Its propellers turned in opposite directions, so it did not pull to one side.'],
  },
  p51: {
    maker: 'North American', country: 'United States', role: 'Fighter', mark: 'P-51D', flew: 'October 1940', built: '15,686', crew: '1',
    engine: 'Packard Merlin V12, 1,490 hp', kmh: 708, span: 11.28, wiki: 'North_American_P-51_Mustang',
    story: [
      'The Mustang began as a British order, and the first one was finished just 102 days after the contract was signed. It was good low down but weak at height, until it was given the Spitfire\'s Merlin engine.',
      'That changed the air war. From late 1943 Mustangs could escort bombers all the way to Berlin and back, and still outfight the defenders when they got there.',
    ],
    facts: ['Göring was quoted as saying: "When I saw Mustangs over Berlin, I knew the jig was up."', 'The Tuskegee Airmen, the first Black American fighter pilots, flew red-tailed Mustangs.', 'The Dominican Republic kept some in service until 1984.'],
  },
  corsair: {
    maker: 'Vought', country: 'United States', role: 'Carrier fighter', mark: 'F4U-4', flew: 'May 1940', built: 'More than 12,500', crew: '1',
    engine: 'Pratt & Whitney R-2800 Double Wasp, 2,380 hp', kmh: 718, span: 12.5, wiki: 'Vought_F4U_Corsair',
    story: [
      'The designers chose the most powerful engine they could get, and it needed a huge propeller. To keep the blades off the ground without long, weak wheel legs, they bent the wings.',
      'Early Corsairs were difficult to land on carriers, so US Marines flew them from island airstrips first. Pilots claimed more than 11 victories for every Corsair lost in air combat.',
    ],
    facts: ['It stayed in production until 1953.', 'Its last battles were in 1969, when Honduras and El Salvador both flew Corsairs in the "Football War".', 'Books say the Japanese called it "Whistling Death", but Japanese sources do not support that.'],
  },
  p47: {
    maker: 'Republic', country: 'United States', role: 'Fighter-bomber', mark: 'P-47D', flew: 'May 1941', built: '15,636', crew: '1',
    engine: 'Pratt & Whitney R-2800 Double Wasp, 2,000 hp', kmh: 715, span: 12.42, wiki: 'Republic_P-47_Thunderbolt',
    story: [
      'Fully loaded it weighed up to eight tons, making it one of the heaviest fighters of the war. Much of the deep body held pipes for a turbocharger, which let the engine breathe in thin air high up.',
      'It carried eight heavy machine guns and was famous for bringing its pilot home with terrible damage. Later in the war it became the US Army\'s main fighter-bomber.',
    ],
    facts: ['Pilots called it the "Jug", because it was shaped like a milk jug.', 'The A-10 "Warthog" is officially the Thunderbolt II, named after it.'],
  },
  tbf: {
    maker: 'Grumman', country: 'United States', role: 'Torpedo bomber', mark: 'TBF', flew: 'August 1941', built: '9,839', crew: '3',
    engine: 'Wright Twin Cyclone R-2600, 1,700 hp', kmh: 447, span: 16.51, wiki: 'Grumman_TBF_Avenger',
    story: [
      'Its first battle was Midway, in June 1942. Six went out, and only one came back, badly damaged. It went on to become the most widely used torpedo bomber of the war.',
      'Avengers helped to sink the two largest battleships ever built, Yamato and Musashi, and about 30 submarines.',
    ],
    facts: ['George H. W. Bush, later US president, flew one in the Pacific. Actor Paul Newman was an Avenger gunner.', 'Flight 19, five Avengers lost in December 1945, helped to start the legend of the Bermuda Triangle.'],
  },
  mosquito: {
    maker: 'de Havilland', country: 'United Kingdom', role: 'Fast bomber', mark: 'B Mk XVI', flew: 'November 1940', built: '7,781', crew: '2',
    engine: '2 × Rolls-Royce Merlin V12, 1,710 hp each', kmh: 668, span: 16.51, wiki: 'De_Havilland_Mosquito',
    story: [
      'The idea sounded mad: a wooden bomber with no guns, relying only on speed. But wood was plentiful, and furniture makers already knew how to work it. In 1941 it was one of the fastest aircraft in the world.',
      'It ended up doing nearly everything: bomber, night fighter, spy plane and low-level raider, including the attack on Amiens prison in 1944.',
    ],
    facts: ['In January 1943 Mosquitos knocked Berlin radio off the air just as Hermann Göring was speaking.', 'Göring complained that the British were turning out a beautiful wooden aircraft in every piano factory.'],
  },
  b17: {
    maker: 'Boeing', country: 'United States', role: 'Heavy bomber', mark: 'B-17G', flew: 'July 1935', built: '12,731', crew: '10',
    engine: '4 × Wright Cyclone R-1820, 1,200 hp each', kmh: 475, span: 31.62, wiki: 'Boeing_B-17_Flying_Fortress',
    story: [
      'American crews flew the B-17 over Germany by day, in tight formations so that their guns could protect each other. Losses were heavy until long-range fighters could go with them.',
      'It became famous for getting home with damage that should have brought it down. B-17s dropped more than 640,000 tons of bombs on Germany and occupied Europe.',
    ],
    facts: ['A Seattle newspaper reporter invented the name Flying Fortress when he saw how many guns it had.', 'The prototype crashed in 1935 because a control lock had been left on. The checklist that pilots still use today was the result.'],
  },
  lancaster: {
    maker: 'Avro', country: 'United Kingdom', role: 'Heavy bomber', mark: 'Mk I', flew: 'January 1941', built: '7,377', crew: '7',
    engine: '4 × Rolls-Royce Merlin XX V12, 1,280 hp each', kmh: 454, span: 31.09, wiki: 'Avro_Lancaster',
    story: [
      'The Lancaster grew out of a failure, the two-engined Manchester. With four reliable Merlins it became the RAF\'s main night bomber and flew about 156,000 missions.',
      'In 1943, 617 Squadron used it to break German dams with bombs that bounced across the water. Later it carried the 10-ton Grand Slam, the heaviest bomb of the war.',
    ],
    facts: ['Only 35 Lancasters completed more than 100 missions.', 'Two can still fly, one in Britain and one in Canada.'],
  },
  me262: {
    maker: 'Messerschmitt', country: 'Germany', role: 'Jet fighter', mark: 'A-1a', flew: 'July 1942 on jet power', built: '1,430', crew: '1',
    engine: '2 × Junkers Jumo 004 jets', kmh: 900, span: 12.6, wiki: 'Messerschmitt_Me_262',
    story: [
      'The Schwalbe ("swallow") was the world\'s first jet fighter in service, and faster than any Allied fighter. German pilots claimed 542 victories in it.',
      'It arrived too late, in mid-1944, and its engines were fragile. Allied pilots found the answer: catch it while it was taking off or landing, when it was slow.',
    ],
    facts: ['Good steel was so scarce that an engine needed an overhaul after 25 hours.', 'Many people blame its delay on Hitler, who wanted it as a bomber. Problems with the engines mattered more.'],
  },
  ho229: {
    maker: 'Horten brothers', country: 'Germany', role: 'Experimental jet', mark: 'H.IX V2', flew: 'February 1945 on jet power', built: '3 prototypes', crew: '1',
    engine: '2 × Junkers Jumo 004 jets', kmh: 960, pace: 'Estimated speed', span: 16.8, wiki: 'Horten_Ho_229',
    story: [
      'Göring asked for a bomber that could carry 1,000 kg for 1,000 km at 1,000 km/h. Two brothers, Walter and Reimar Horten, answered with a jet that was all wing, with no body and no tail.',
      'It flew under its own power only a few times. On 18 February 1945 an engine failed and test pilot Erwin Ziller was killed. The war ended before another could fly.',
    ],
    facts: ['It was made largely of wood. The claim that it was meant to be a stealth aircraft came decades later, and tests of the glue found no sign of the special charcoal.', 'The last one is in the Smithsonian\'s museum near Washington.'],
  },

  // ------------------------------------------------------------------ Korea to Vietnam
  f86: {
    maker: 'North American', country: 'United States', role: 'Jet fighter', mark: 'F-86F', flew: 'October 1947', built: '9,860', crew: '1',
    engine: 'General Electric J47 jet', kmh: 1106, span: 11.91, wiki: 'North_American_F-86_Sabre',
    story: [
      'The Sabre was America\'s first swept-wing fighter. In Korea it met the Soviet-built MiG-15 in the first big battles between jets, over an area that pilots called MiG Alley.',
      'The two were closely matched. The MiG climbed better and hit harder, while the Sabre could out-dive it and had a better gunsight.',
    ],
    facts: ['In 1953 Jacqueline Cochran became the first woman to break the sound barrier, in a Canadian-built Sabre.', 'Bolivia flew Sabres until 1994.'],
  },
  mig15: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Jet fighter', mark: 'MiG-15bis', flew: 'December 1947', built: 'More than 17,000', crew: '1',
    engine: 'Klimov VK-1 jet', kmh: 1076, span: 10.08, wiki: 'Mikoyan-Gurevich_MiG-15',
    story: [
      'Soviet designers had a fine airframe but no engine good enough for it. Britain solved the problem by selling them Rolls-Royce Nene jets after the war, which were quickly copied.',
      'When it appeared over Korea in 1950 it shocked the West: it was better than every jet there until the Sabre arrived. It is one of the most-produced jets ever.',
    ],
    facts: ['In 1953 the North Korean pilot No Kum-sok landed his in the South and received a $100,000 reward.', 'Yuri Gagarin, the first person in space, died in a two-seat MiG-15 in 1968.'],
  },
  f4: {
    maker: 'McDonnell', country: 'United States', role: 'Fighter-bomber', mark: 'F-4E', flew: 'May 1958', built: '5,195', crew: '2',
    engine: '2 × General Electric J79 jets', kmh: 2370, mach: 2.23, span: 11.7, wiki: 'McDonnell_Douglas_F-4_Phantom_II',
    story: [
      'The Phantom was built to protect the US fleet with missiles alone. It was big, smoky and enormously powerful, and it set 15 world records, including speed and altitude.',
      'In Vietnam its crews found that missiles often missed and that they badly missed having a gun. The F-4E finally got one in the nose.',
    ],
    facts: ['It is the only aircraft that both US display teams, the Thunderbirds and the Blue Angels, have flown.', 'The air forces of 11 other countries bought it.'],
  },
  mig21: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Jet fighter', mark: 'MiG-21bis', flew: 'February 1955', built: '11,496', crew: '1',
    engine: 'Tumansky R-25 jet', kmh: 2175, mach: 2.05, span: 7.15, wiki: 'Mikoyan-Gurevich_MiG-21',
    story: [
      'Simple, small, cheap and twice as fast as sound, the MiG-21 is the most-produced supersonic jet in history. About 60 countries on four continents have flown it.',
      'Over Vietnam it was a serious opponent for the much larger Phantom. It carried little fuel and few weapons, but it was hard to see and quick to strike.',
    ],
    facts: ['In Vietnam it was called the "silver swallow".', 'Some are still in service, seventy years after the first flight.'],
  },
  ac130: {
    maker: 'Lockheed', country: 'United States', role: 'Gunship', mark: 'AC-130', flew: '1967', built: 'Converted from C-130 transports', crew: '7 or more',
    engine: '4 × Allison T56 turboprops', kmh: 669, span: 40.4, wiki: 'Lockheed_AC-130',
    story: [
      'In Vietnam the US Air Force put guns in the side of old transports and flew circles around the target, so that the guns always pointed at it. It worked so well that the bigger Hercules was converted as well.',
      'All of its guns point out of the left side. It can stay over one place and protect troops on the ground for hours, mostly at night.',
    ],
    facts: ['One of its guns is a 105 mm cannon, normally a piece of field artillery.', 'The circling trick is called a pylon turn, and you can fly it in this game.'],
  },
  sr71: {
    maker: 'Lockheed', country: 'United States', role: 'Spy plane', mark: 'SR-71A', flew: 'December 1964', built: '32', crew: '2',
    engine: '2 × Pratt & Whitney J58 jets', kmh: 3540, mach: 3.3, span: 16.94, wiki: 'Lockheed_SR-71_Blackbird',
    story: [
      'The Blackbird photographed the world from 26 km up at more than three times the speed of sound. If a missile was fired at it, the standard answer was to go faster.',
      'It set its speed record in 1976, and no other jet with a crew has beaten it. At that speed the air heats the skin so much that the aircraft had to be made mostly of titanium.',
    ],
    facts: ['On the ground it leaked fuel, because its panels only fitted tightly once they were hot.', 'In 1974 it flew from New York to London in 1 hour 54 minutes.'],
  },
  b52: {
    maker: 'Boeing', country: 'United States', role: 'Heavy bomber', mark: 'B-52H', flew: 'April 1952', built: '744', crew: '5',
    engine: '8 × Pratt & Whitney TF33 jets', kmh: 1046, span: 56.4, wiki: 'Boeing_B-52_Stratofortress',
    story: [
      'In 1948 the Air Force turned down Boeing\'s propeller-driven design. The engineers went back to their hotel in Dayton, Ohio, and redrew the bomber with jets in a few days. They bought supplies at a hobby shop to build the model.',
      'Meant to carry atomic bombs, it has dropped ordinary ones from Vietnam to Afghanistan. It is due to serve into the 2050s, about a hundred years after its first flight.',
    ],
    facts: ['The last one was built in 1962.', 'From wingtip to wingtip it is longer than the Wright brothers\' whole first flight.'],
  },

  // ------------------------------------------------------------------ Modern jets
  f14: {
    maker: 'Grumman', country: 'United States', role: 'Carrier fighter', mark: 'F-14D', flew: 'December 1970', built: '712', crew: '2',
    engine: '2 × General Electric F110 jets', kmh: 2485, mach: 2.34, span: 19.55, wiki: 'Grumman_F-14_Tomcat',
    story: [
      'The Tomcat had to protect aircraft carriers from bombers a long way off, so it carried a huge radar and long-range Phoenix missiles. Its wings swing back for speed and forward for landing, and a computer does it automatically.',
      'The US Navy retired it in 2006. Iran, which bought its Tomcats before the 1979 revolution, was the only other country ever to fly it.',
    ],
    facts: ['The 1986 film Top Gun made it a star.', 'Its first US victories were over two Libyan jets above the Gulf of Sidra in 1981.'],
  },
  a10: {
    maker: 'Fairchild Republic', country: 'United States', role: 'Ground attack', mark: 'A-10C', flew: 'May 1972', built: '716', crew: '1',
    engine: '2 × General Electric TF34 jets', kmh: 706, span: 17.53, wiki: 'Fairchild_Republic_A-10_Thunderbolt_II',
    story: [
      'The Warthog was designed around its gun, a seven-barrelled 30 mm cannon made to destroy tanks. It is slow on purpose: it has to see soldiers on the ground and help them.',
      'It is also built to be hit. The pilot sits in a 540 kg "bathtub" of titanium, and the aircraft can fly home on cables if the hydraulics fail.',
    ],
    facts: ['In 2003 Captain Kim Campbell flew one back from Baghdad like that, with an engine damaged and the hydraulics gone.', 'The engines sit high at the back, away from stones and ground fire.'],
  },
  f15: {
    maker: 'McDonnell Douglas', country: 'United States', role: 'Fighter', mark: 'F-15C', flew: 'July 1972', built: '1,198 (A to D models)', crew: '1',
    engine: '2 × Pratt & Whitney F100 jets', kmh: 2655, mach: 2.5, span: 13.06, wiki: 'McDonnell_Douglas_F-15_Eagle',
    story: [
      'The Eagle was made for one job: winning air battles. It has enough thrust to speed up while climbing, and a radar that finds its targets from far away.',
      'Its record is extraordinary: 104 victories in air combat and not one loss, counted up to 2008. The United States, Israel, Japan and Saudi Arabia have all flown it.',
    ],
    facts: ['In 1983 an Israeli F-15 lost almost a whole wing in a collision, and the pilot still landed it.', 'In 1985 an F-15 shot down a satellite.'],
  },
  harrier: {
    maker: 'McDonnell Douglas', country: 'United States and United Kingdom', role: 'Jump jet', mark: 'AV-8B', flew: 'November 1981', built: '337 (AV-8B)', crew: '1',
    engine: 'Rolls-Royce Pegasus jet', kmh: 1083, mach: 0.9, span: 9.25, wiki: 'McDonnell_Douglas_AV-8B_Harrier_II',
    story: [
      'Four nozzles can turn the engine\'s thrust downwards, so a Harrier can stop in mid-air and land on a small ship or a forest clearing. The idea was British. The US Marines wanted a version that could carry more, and this is it.',
      'It flew in the Gulf War, over the Balkans, and in Iraq and Afghanistan. The Marines retired theirs in June 2026.',
    ],
    facts: ['In 1996 a Pepsi advert jokingly offered a Harrier for seven million points. A student tried to claim it, went to court and lost.', 'It usually takes off with a short run, because rising straight up burns so much fuel.'],
  },
  f16: {
    maker: 'General Dynamics', country: 'United States', role: 'Fighter', mark: 'F-16C', flew: 'January 1974', built: 'More than 4,600', crew: '1',
    engine: 'General Electric F110 or Pratt & Whitney F100 jet', kmh: 2175, mach: 2.05, span: 9.96, wiki: 'General_Dynamics_F-16_Fighting_Falcon',
    story: [
      'It was meant to be a small, cheap fighter to go with the costly F-15. It turned out so agile and useful that about 25 countries bought it, and it is still being built.',
      'It is unstable on purpose. That makes it quick to turn, but no human could keep it straight, so computers do. Pilots steer by electric signals from a stick at their side.',
    ],
    facts: ['Its first flight was an accident. In a fast taxi test it began to roll about, and the pilot decided it was safer to take off.', 'The seat leans back 30 degrees to help the pilot stand hard turns.', 'Pilots call it the Viper, not the Fighting Falcon.'],
  },
  su27: {
    maker: 'Sukhoi', country: 'Soviet Union', role: 'Fighter', mark: 'Su-27SK', flew: 'May 1977', built: '680', crew: '1',
    engine: '2 × Saturn AL-31F jets', kmh: 2500, mach: 2.35, span: 14.7, wiki: 'Sukhoi_Su-27',
    story: [
      'When the Soviet Union learned about the F-15, it ordered something to beat it. The first Sukhoi design was not good enough, so it was almost completely redrawn before production.',
      'The result was large, long-ranged and astonishingly agile. A whole family of fighters has grown out of it, and it is still in service.',
    ],
    facts: ['In 1989 Viktor Pugachev showed the Cobra: the nose rears up past the vertical while the aircraft keeps flying forward.', 'A stripped-down one, the P-42, took climbing records from the F-15.'],
  },
  f18: {
    maker: 'McDonnell Douglas', country: 'United States', role: 'Carrier fighter and attack', mark: 'F/A-18C', flew: 'November 1978', built: '1,480 (A to D models)', crew: '1 or 2',
    engine: '2 × General Electric F404 jets', kmh: 1915, mach: 1.8, span: 12.3, wiki: 'McDonnell_Douglas_F/A-18_Hornet',
    story: [
      'The Hornet comes from a loser. Its ancestor, the YF-17, lost the Air Force contest to the F-16, but the Navy liked its two engines and had it reworked for carriers.',
      'The F/A in the name means fighter and attack. It really is both: in 1991 two Hornets on their way to bomb an airfield shot down two MiG-21s, and then went on to bomb it.',
    ],
    facts: ['That dogfight took 40 seconds.', 'The Blue Angels began flying Hornets in 1986.'],
  },
  f117: {
    maker: 'Lockheed', country: 'United States', role: 'Stealth attack', mark: 'F-117A', flew: 'June 1981', built: '64', crew: '1',
    engine: '2 × General Electric F404 jets', kmh: 1100, mach: 0.92, span: 13.21, wiki: 'Lockheed_F-117_Nighthawk',
    story: [
      'The flat panels scatter radar waves away from the sender, so the aircraft hardly shows on a screen. They also make it a terrible flying shape, and only computers keep it steady.',
      'It was secret for years. The US Air Force denied that it existed until November 1988. In 1991 it bombed heavily defended Baghdad.',
    ],
    facts: ['It cannot fight other aircraft, whatever the F in its name suggests.', 'One was shot down over Serbia in 1999. Its canopy is in a museum in Belgrade.', 'It retired from combat in 2008, but some still fly for training.'],
  },
  b2: {
    maker: 'Northrop', country: 'United States', role: 'Stealth bomber', mark: 'Block 30', flew: 'July 1989', built: '21', crew: '2',
    engine: '4 × General Electric F118 jets', kmh: 1010, span: 52.4, wiki: 'Northrop_B-2_Spirit',
    story: [
      'With no body and no tail there is very little for radar to see. Northrop had built giant flying wings in the 1940s, but it took modern computers to make the shape practical.',
      'The Cold War ended just as it arrived, so only 21 were made. With everything counted, each one cost about 2.1 billion dollars.',
    ],
    facts: ['Missions can last more than 44 hours, flying from Missouri to the other side of the world and back.', 'It needs its own air-conditioned hangar to look after its stealth skin.'],
  },
  f22: {
    maker: 'Lockheed Martin', country: 'United States', role: 'Stealth fighter', mark: 'F-22A', flew: 'September 1997', built: '195', crew: '1',
    engine: '2 × Pratt & Whitney F119 jets', kmh: 2414, mach: 2.25, span: 13.56, wiki: 'Lockheed_Martin_F-22_Raptor',
    story: [
      'The Raptor was the first fighter to put everything together: stealth, extreme agility and the power to cruise faster than sound without afterburners. Its missiles are hidden inside.',
      'It was so expensive that production stopped in 2011, after 187 for the squadrons. Congress has never allowed it to be sold abroad.',
    ],
    facts: ['Its first victory in the air was over a balloon: the suspected Chinese spy balloon of February 2023, about 18 km up.', 'Its engine nozzles tilt up and down to help it turn.'],
  },

  // ------------------------------------------------------------------ Civil aircraft
  cub: {
    maker: 'Piper', country: 'United States', role: 'Light aircraft', mark: 'J3C-65', flew: '1938', built: 'About 20,000', crew: '1, plus 1 passenger',
    engine: 'Continental A-65, 65 hp', kmh: 140, span: 10.74, wiki: 'Piper_J-3_Cub',
    story: [
      'Simple, cheap and slow, the Cub taught a generation to fly. Before the war it was the main trainer of the American scheme that gave thousands of civilians their first lessons.',
      'In uniform it became the L-4, which carried messages and directed artillery. Wartime demand was so great that a new Cub was finished every 20 minutes.',
    ],
    facts: ['Its colour has a name of its own: Cub Yellow.', 'In France, Major Charles Carpenter tied six bazookas to his and attacked tanks. He called it Rosie the Rocketer.'],
  },
  c172: {
    maker: 'Cessna', country: 'United States', role: 'Light aircraft', mark: '172R', flew: 'June 1955', built: 'More than 44,000', crew: '1, plus 3 passengers',
    engine: 'Lycoming O-360, 160 hp', kmh: 226, pace: 'Cruising speed', span: 11, wiki: 'Cessna_172',
    story: [
      'No aircraft has been built in greater numbers. The 172 is easy to fly, forgiving of mistakes and cheap to run, so a great many pilots took their first lesson in one.',
      'It began as an older Cessna with a nose wheel added to make landings easier. Seventy years later it is still being made.',
    ],
    facts: ['In 1958 and 1959 two men kept one in the air for nearly 65 days. They took on fuel from a truck driving along beneath them.', 'In 1987 the German teenager Mathias Rust flew one through Soviet air defences and landed beside Red Square.'],
  },
  cherokee: {
    maker: 'Piper', country: 'United States', role: 'Light aircraft', mark: 'PA-28-140', flew: 'January 1960', built: 'More than 32,700', crew: '1, plus 3 passengers',
    engine: 'Lycoming O-320, 150 hp', kmh: 228, span: 9.14, wiki: 'Piper_PA-28_Cherokee',
    story: [
      'Piper wanted a cheap answer to the Cessna 172 and chose the opposite layout, with the wing underneath. Pilots have argued about which is better ever since.',
      'The family is still in production, with engines from 140 to 300 horsepower. It is the fourth most-produced aircraft in history.',
    ],
    facts: ['There is only one door, on the right. Everybody climbs in over the wing.', 'The short, straight wing of the early ones was called the "Hershey bar", after the chocolate.'],
  },
  lvlls: {
    maker: 'Piper', country: 'United States', role: 'Light aircraft', mark: 'PA-28-140 Cruiser', flew: '1964, when the type was approved', built: 'One LV-LLS, number 28-7425277', crew: '1, plus 3 passengers',
    engine: 'Lycoming O-320, 150 hp', kmh: 228, span: 9.14, wiki: 'Piper_PA-28_Cherokee',
    story: [
      'This is one particular aircraft: a Cherokee registered in Argentina as LV-LLS. Its serial number, 28-7425277, says that Piper built it for the 1974 season. In April 1989 it was photographed at the Matanza flying club, near Buenos Aires.',
      'The 140 began in 1964 as a trainer with only two seats. In 1971 came a version for families, the Cruiser 2+2, and in 1974 Piper shortened the name to Cruiser. In spite of the number 140, the engine gives 150 horsepower.',
    ],
    facts: ['The Argentine firm Chincul built 960 aircraft of the Cherokee family in San Juan between 1972 and 1995.', 'The blue and black band here is copied from a sister aircraft in Britain. The real colours of LV-LLS may be different.', 'The straight wing is called the “Hershey bar”, after the chocolate.'],
  },
  bonanza: {
    maker: 'Beechcraft', country: 'United States', role: 'Light aircraft', mark: 'G36', flew: 'December 1945', built: 'More than 18,500', crew: '1, plus 5 passengers',
    engine: 'Continental IO-550, 300 hp', kmh: 326, pace: 'Cruising speed', span: 10.2, wiki: 'Beechcraft_Bonanza',
    story: [
      'In 1947, when many small aircraft were still wood and cloth, the Bonanza was sleek, all metal and fast, with wheels that folded away. It has been in production longer than any other aircraft.',
      'Early ones have a tail shaped like a V, with two surfaces doing the work of three. Later models have an ordinary tail, and the V was dropped in 1982.',
    ],
    facts: ['In 1949 Bill Odom flew one from Hawaii to the US mainland, the first light aircraft to do it.', 'It earned the grim nickname "doctor killer", after wealthy amateurs who bought more aircraft than they could handle.'],
  },
  beaver: {
    maker: 'de Havilland Canada', country: 'Canada', role: 'Bush plane', mark: 'DHC-2', flew: 'August 1947', built: '1,657', crew: '1, plus 6 passengers',
    engine: 'Pratt & Whitney Wasp Junior, 450 hp', kmh: 255, span: 14.63, wiki: 'De_Havilland_Canada_DHC-2_Beaver',
    story: [
      'The Beaver was designed around the wishes of the people who fly to places without roads. It gets in and out of very short strips and lakes, on wheels, skis or floats, and it carries almost anything.',
      'Production ended in 1967, but many are still at work, especially around the lakes and islands of Canada and Alaska.',
    ],
    facts: ['Actor Harrison Ford owns one and calls it his favourite.', 'The US Army bought more than half of all those built.', 'One supported Sir Edmund Hillary\'s expedition to the South Pole in 1958.'],
  },
  aa1: {
    maker: 'American Aviation, later Grumman American', country: 'United States', role: 'Light aircraft', mark: 'AA-1A', flew: 'July 1963', built: '1,820', crew: '1, plus 1 passenger',
    engine: 'Lycoming O-235, 108 hp', kmh: 222, span: 7.46, wiki: 'Grumman_American_AA-1',
    story: [
      'Jim Bede designed it in 1962 as a kit that people could build at home, with folding wings so that it could be towed behind a car. It was sold ready-made instead, and the wings no longer fold.',
      'It is light and lively on the controls, and quick for its small engine. Grumman bought the company, which is how a sporty two-seater came to share a name with the Tomcat.',
    ],
    facts: ['It has no rivets in its wings. They are glued together, and the body is an aluminium honeycomb.', 'The first production version was called the Yankee.'],
  },
  caravan: {
    maker: 'Cessna', country: 'United States', role: 'Utility aircraft', mark: '208', flew: 'December 1982', built: 'More than 3,000', crew: '1 or 2, plus 9 passengers',
    engine: 'Pratt & Whitney Canada PT6A turboprop', kmh: 344, pace: 'Cruising speed', span: 15.87, wiki: 'Cessna_208_Caravan',
    story: [
      'The Caravan is a flying pick-up truck: one tough turbine engine, a big square cabin and wheels that do not mind a rough strip. It also flies on floats and skis.',
      'It works in about a hundred countries as a small airliner, freighter, air ambulance and parachute plane. The fleet had flown 24 million hours by 2022.',
    ],
    facts: ['The parcel company FedEx asked for a version without windows, and it carries parcels to small towns.'],
  },
  kingair: {
    maker: 'Beechcraft', country: 'United States', role: 'Business turboprop', mark: 'Super King Air 200', flew: 'October 1972', built: 'More than 4,400', crew: '1 or 2, plus passengers',
    engine: '2 × Pratt & Whitney Canada PT6A turboprops, 850 hp each', kmh: 535, span: 16.61, wiki: 'Beechcraft_Super_King_Air',
    story: [
      'It is smaller and slower than a business jet, but it uses less fuel and can land on short runways. That mix has kept it in production since the early 1970s, longer than any rival.',
      'It carries company directors, but also patients, coastguards and scientists. Australia\'s Royal Flying Doctor Service depends on it to reach the outback.',
    ],
    facts: ['The US armed forces fly it too, as the C-12 Huron.', 'Beechcraft designed the futuristic Starship to replace it. The King Air outlived it.'],
  },
  learjet: {
    maker: 'Gates Learjet', country: 'United States', role: 'Business jet', mark: 'Learjet 36A', flew: 'August 1973', built: '738', crew: '2, plus up to 8 passengers',
    engine: '2 × Garrett TFE731 jets', kmh: 872, span: 12.04, wiki: 'Learjet_35',
    story: [
      'The first Learjet took ideas from a Swiss jet fighter, the P-16, and the family has looked like a fighter for business people ever since. The 35 added quieter engines that used less fuel, so it could go much farther.',
      'More have been sold than any other Learjet. Many now carry patients rather than executives.',
    ],
    facts: ['In 1976 the golfer Arnold Palmer flew its sister, the Learjet 36, around the world in 57 hours and 26 minutes.', 'The US Air Force bought it as the C-21.'],
  },
  wright: {
    maker: 'Wright Cycle Company', country: 'United States', role: 'First powered aeroplane', mark: '1903 Flyer', flew: 'December 1903', built: '1', crew: '1',
    engine: 'Wright 4-cylinder, 12 hp', kmh: 48, span: 12.29, wiki: 'Wright_Flyer',
    story: [
      'Two brothers who ran a bicycle shop did what governments and professors had failed to do. On 17 December 1903, on a windy beach in North Carolina, Orville Wright flew for 12 seconds and covered 37 metres. That is less than the wingspan of a jumbo jet.',
      'They flew four times that day, and the last flight lasted 59 seconds. Then a gust of wind picked the Flyer up and rolled it over. It never flew again.',
    ],
    facts: ['No car engine was light enough, so their mechanic, Charlie Taylor, built one from scratch.', 'They tossed a coin for the first try, three days earlier. Wilbur won it, but that attempt failed.', 'The pilot lay on his stomach and steered by moving his hips, which twisted the wings.'],
  },
  bleriot: {
    maker: 'Louis Blériot', country: 'France', role: 'Pioneer monoplane', mark: 'Type XI', flew: 'January 1909', built: 'More than 100', crew: '1',
    engine: 'Anzani 3-cylinder, 25 hp', kmh: 76, span: 7.79, wiki: 'Blériot_XI',
    story: [
      'On 25 July 1909 Louis Blériot flew from Calais to Dover in 36 and a half minutes, without a compass. It was the first aeroplane flight across the English Channel, and it won him a prize of £1,000.',
      'The landing broke the propeller and the wheels, but it made his fortune. Two months later he had orders for 103 aircraft, and his schools went on to train about half of all the pilots licensed in France before the First World War.',
    ],
    facts: ['A London newspaper announced: "Britain is no longer an island."', 'One built in 1909 still makes short hops in England. It is the oldest aircraft in the world that can fly.'],
  },
  spirit: {
    maker: 'Ryan Airlines', country: 'United States', role: 'Long-distance record breaker', mark: 'NYP', flew: 'April 1927', built: '1', crew: '1',
    engine: 'Wright Whirlwind J-5C, 223 hp', kmh: 214, span: 14.02, wiki: 'Spirit_of_St._Louis',
    story: [
      'In May 1927 Charles Lindbergh, a 25-year-old who flew the post, took off from New York alone. He landed in Paris 33 and a half hours later. Nobody had made the crossing alone before, and he became one of the most famous people in the world.',
      'The aircraft was designed and built for him in about 60 days. It was really a flying fuel tank: the biggest tanks sat in front of the pilot, so there was no front window at all.',
    ],
    facts: ['To look ahead he used a periscope, or leaned out of a side window.', 'He took no radio, to save weight.', 'The aircraft was hard to keep steady. He wrote that this helped him to stay awake.'],
  },
  hurricane: {
    maker: 'Hawker', country: 'United Kingdom', role: 'Fighter', mark: 'Mk II', flew: 'November 1935', built: '14,487', crew: '1',
    engine: 'Rolls-Royce Merlin XX V12, 1,185 hp', kmh: 547, span: 12.19, wiki: 'Hawker_Hurricane',
    story: [
      'The Spitfire got the glory, but the Hurricane did most of the work. In the Battle of Britain in 1940 it caused about 60 per cent of the German losses.',
      'It was a new fighter built in an old way, with a frame of metal tubes covered in wood and fabric. That made it simple to build, and quick to mend at the airfield.',
    ],
    facts: ['Cannon shells could pass right through the fabric without exploding.', 'Some were fired from ships by catapult to protect convoys. With nowhere to land, the pilot had to come down in the sea.'],
  },
  il2: {
    maker: 'Ilyushin', country: 'Soviet Union', role: 'Ground attack', mark: 'Il-2M', flew: 'October 1939', built: '36,183', crew: '2',
    engine: 'Mikulin AM-38F V12, 1,720 hp', kmh: 410, span: 14.6, wiki: 'Ilyushin_Il-2',
    story: [
      'The front of the Il-2 is a tub of steel armour, with the engine, the fuel and the pilot inside. The armour is not bolted on: it is the body of the aircraft. That let it attack at low level through fire that brought others down.',
      'Together with its successor, the Il-10, it is the most-produced military aircraft in history.',
    ],
    facts: ['When a factory fell behind, Stalin wrote that the Red Army needed the Il-2 "like the air it breathes, like the bread it eats".', 'The rear gunner sat outside the armoured tub, and was about four times as likely to be hit as the pilot.', 'Soldiers called it the flying tank.'],
  },
  dc3: {
    maker: 'Douglas', country: 'United States', role: 'Airliner', mark: 'DC-3A', flew: 'December 1935', built: '16,079, military versions included', crew: '2, plus 21 to 32 passengers',
    engine: '2 × Pratt & Whitney Twin Wasp, 1,200 hp each', kmh: 339, pace: 'Cruising speed', span: 29, wiki: 'Douglas_DC-3',
    story: [
      'The DC-3 was one of the first airliners that could make money from passengers alone, without being paid to carry the post. It crossed the United States overnight, with only three stops.',
      'In the Second World War more than 10,000 were built for the US forces, as the C-47 and under other names. Afterwards the surplus ones started airlines all over the world.',
    ],
    facts: ['It began as a sleeper with 14 beds, after a very long phone call from the head of American Airlines.', 'It first flew on 17 December 1935, 32 years to the day after the Wright brothers.', 'About 150 were still flying in 2023.'],
  },
  x1: {
    maker: 'Bell', country: 'United States', role: 'Rocket research aircraft', mark: 'X-1', flew: 'January 1946', built: '7', crew: '1',
    engine: 'Reaction Motors XLR11 rocket', kmh: 1600, span: 8.53, wiki: 'Bell_X-1',
    story: [
      'Nobody knew whether an aircraft could be controlled at the speed of sound. The X-1 was shaped like a rifle bullet, because bullets were known to fly steadily at that speed.',
      'On 14 October 1947 a B-29 bomber dropped it over the California desert. Chuck Yeager lit the rocket and reached Mach 1.06, the first person to fly faster than sound in level flight. With its fuel gone, the X-1 glided down to a dry lake.',
    ],
    facts: ['Yeager had broken two ribs falling from a horse two nights before. He told a friend, not his bosses, and closed the hatch with a piece of broom handle.', 'He named it Glamorous Glennis, after his wife.'],
  },
  mirage3: {
    maker: 'Dassault', country: 'France', role: 'Fighter', mark: 'IIIE', flew: 'November 1956', built: '1,422', crew: '1',
    engine: 'SNECMA Atar 09C jet with afterburner', kmh: 2350, mach: 2.2, span: 8.22, wiki: 'Dassault_Mirage_III',
    story: [
      'In October 1958 a Mirage III became the first Western European aircraft to pass Mach 2 in level flight. Its thin triangular wing needed no tailplane, which kept it small and light.',
      'It made France a leading seller of fighters. Israel, Australia, South Africa, Pakistan, Switzerland and Argentina all flew it, and it became famous in the Six-Day War of 1967.',
    ],
    facts: ['It could carry a rocket motor under its tail as well as its jet, for a faster climb.', 'Australia and Switzerland built their own.'],
  },
  f35: {
    maker: 'Lockheed Martin', country: 'United States', role: 'Stealth strike fighter', mark: 'F-35B', flew: 'December 2006', built: 'More than 1,400 of all versions', crew: '1',
    engine: 'Pratt & Whitney F135 jet with afterburner, driving a lift fan', kmh: 1976, mach: 1.6, span: 10.7, wiki: 'Lockheed_Martin_F-35_Lightning_II',
    story: [
      'There are three versions: the A for ordinary runways, the B that can land straight down, and the C for aircraft carriers. The B went into service first, with the US Marines in 2015.',
      'To hover, it swings its tail pipe down and opens doors behind the cockpit. A shaft from the engine turns a big fan there, so that air pushes down at the front as well as the back.',
    ],
    facts: ['The pilot has no display on the dashboard glass. Speed, height and targets appear inside the helmet, wherever the pilot looks.', 'Six cameras around the aircraft feed the helmet too, by day and by night.', 'Its name honours two older Lightnings: the American P-38 and a British jet.'],
  },
  concorde: {
    maker: 'Sud Aviation and British Aircraft Corporation', country: 'France and United Kingdom', role: 'Supersonic airliner', mark: 'Concorde', flew: 'March 1969', built: '20', crew: '3, plus 92 to 120 passengers',
    engine: '4 × Rolls-Royce/SNECMA Olympus 593 jets with afterburners', kmh: 2179, mach: 2.04, span: 25.6, wiki: 'Concorde',
    story: [
      'Concorde carried passengers at twice the speed of sound for 27 years. From Paris to New York took under three and a half hours, when other airliners needed eight.',
      'It used a lot of fuel, and its sonic boom kept it to routes over the sea, so only Air France and British Airways ever bought it. One crashed in Paris in July 2000, killing 113 people, and the last ones retired in 2003.',
    ],
    facts: ['The air heated it so much that it grew by up to 30 centimetres in flight.', 'The long nose tilts down for landing, so that the pilots can see the runway.', 'The record from New York to London is 2 hours, 52 minutes and 59 seconds, set in 1996.'],
  },
  // ------------------------------------------------------------------ Ten more famous aircraft
  nieuport17: {
    maker: 'Nieuport', country: 'France', role: 'Fighter', mark: '17 C.1', flew: 'January 1916', built: 'About 3,600', crew: '1',
    engine: 'Le Rhône 9J rotary, 110 hp', kmh: 170, span: 8.16, wiki: 'Nieuport_17',
    story: [
      'The lower wing is only half as wide as the upper one. That gave the pilot a better view down and helped it climb faster than its rivals. By the start of 1917 it equipped every fighter squadron in the French air service.',
      'Almost all the great French aces flew it, among them Georges Guynemer and Charles Nungesser. The British army and navy flew it as well.',
    ],
    facts: ['The narrow lower wing could twist in a very fast dive, sometimes until it broke.', 'The American volunteers of the Lafayette Escadrille flew it before their country joined the war.', 'The model here wears a black heart like the one on Nungesser\'s aircraft.'],
  },
  swordfish: {
    maker: 'Fairey', country: 'United Kingdom', role: 'Torpedo bomber', mark: 'Mk I', flew: 'April 1934', built: '2,391', crew: '3',
    engine: 'Bristol Pegasus IIIM.3 radial, 690 hp', kmh: 230, span: 13.87, wiki: 'Fairey_Swordfish',
    story: [
      'It was an old-fashioned biplane when the war began, yet it sank a greater tonnage of Axis shipping than any other Allied aircraft. On the night of 11 November 1940 a small force from HMS Illustrious badly damaged three Italian battleships in the harbour at Taranto.',
      'On 26 May 1941 a torpedo from a Swordfish of HMS Ark Royal jammed the rudders of the German battleship Bismarck, and the Royal Navy caught and sank her the next day. In February 1942 all six Swordfish that attacked German battleships in the Channel were shot down.',
    ],
    facts: ['Crews called it the "Stringbag": like a housewife\'s shopping bag, it could carry anything.', 'Some flew so low at the Bismarck that most of her guns could not point down far enough to hit them.', 'It stayed in front-line service until the war in Europe ended, longer than the biplane built to replace it.'],
  },
  fw190: {
    maker: 'Focke-Wulf', country: 'Germany', role: 'Fighter', mark: 'A-8', flew: 'June 1939', built: 'Over 20,000', crew: '1',
    engine: 'BMW 801 D-2 radial, 1,700 PS', kmh: 652, span: 10.51, wiki: 'Focke-Wulf_Fw_190',
    story: [
      'Designer Kurt Tank thought the Bf 109 and the Spitfire were racehorses: fast, but delicate. He wanted a cavalry horse, a fighter that could work from rough fields and take punishment.',
      'When it appeared over France in August 1941 it beat the Spitfire Mk V in almost everything except a tight turn. The RAF had no real answer until the Spitfire Mk IX arrived in the summer of 1942.',
    ],
    facts: ['In June 1942 a German pilot, Armin Faber, landed one at an RAF airfield in Wales by mistake, and the British were able to test it.', 'A fan behind the propeller blows air over the tightly cowled engine.', 'Its nickname was "Würger", the shrike or butcher bird.'],
  },
  b25: {
    maker: 'North American', country: 'United States', role: 'Medium bomber', mark: 'B-25J', flew: 'August 1940', built: '9,816', crew: '5',
    engine: '2 × Wright R-2600 Twin Cyclone radials, 1,700 hp each', kmh: 438, span: 20.6, wiki: 'North_American_B-25_Mitchell',
    story: [
      'In April 1942 Lieutenant Colonel James Doolittle led B-25s off the deck of the carrier USS Hornet to bomb Japan. They did little damage, but it was the first raid on the Japanese home islands.',
      'In the Pacific jungle, bombing from medium height was little use, so crews attacked at treetop height instead. The glass nose was often replaced by a solid one full of heavy machine guns; some J models had up to 18 guns, most of them firing forwards.',
    ],
    facts: ['It is named after Billy Mitchell, a pioneer of American military aviation.', 'In July 1945 one flew into the Empire State Building in fog, killing fourteen people.', 'One B-25, "Patches", came home with over 400 patched holes and flew slightly sideways ever after.'],
  },
  vulcan: {
    maker: 'Avro', country: 'United Kingdom', role: 'Strategic bomber', mark: 'B.2', flew: 'August 1952', built: '136', crew: '5',
    engine: '4 × Bristol Siddeley Olympus jets', kmh: 988, mach: 0.93, span: 33.83, wiki: 'Avro_Vulcan',
    story: [
      'The Vulcan was built to carry Britain\'s nuclear bombs. At the 1955 Farnborough air show test pilot Roly Falk took one through a barrel roll in front of the crowd, and was told never to do it again.',
      'Its only combat came in 1982, just before it retired. On the first Black Buck raid one Vulcan flew from Ascension Island to the Falklands with 21 bombs and hit the runway at Stanley. Eleven tanker aircraft took off with it to keep it, and each other, in fuel.',
    ],
    facts: ['Crowds nicknamed it the "Tin Triangle".', 'At about 90 per cent power its engines give a famous howl.', 'At 16 hours there and back, the Black Buck raids were the longest bombing raids in history at the time.'],
  },
  typhoon: {
    maker: 'Eurofighter', country: 'United Kingdom, Germany, Italy and Spain', role: 'Multirole fighter', mark: 'Typhoon', flew: 'March 1994', built: '611 by June 2026', crew: '1 or 2',
    engine: '2 × Eurojet EJ200 jets with afterburners', kmh: 2495, mach: 2.35, span: 10.95, wiki: 'Eurofighter_Typhoon',
    story: [
      'Britain, Germany, Italy and Spain share the work of building it. France began the project with them, but left to design its own Dassault Rafale.',
      'The small wings near the nose and the big delta behind make it unstable on purpose, so that it turns very sharply. A computer constantly works the controls to keep it steady.',
    ],
    facts: ['It can fly faster than sound without using its afterburners.', 'It was the first fighter in production that the pilot can talk to: it understands spoken commands.', 'Its first combat was over Libya in 2011.'],
  },
  geebee: {
    maker: 'Granville Brothers', country: 'United States', role: 'Racing aircraft', mark: 'R-1', flew: 'August 1932', built: '1, and a sister, the R-2', crew: '1',
    engine: 'Pratt & Whitney R-1340 Wasp radial, 800 hp', kmh: 474, span: 7.62, wiki: 'Granville_Gee_Bee_Model_R_Super_Sportster',
    story: [
      'The Granville brothers of Springfield, Massachusetts wrapped the smallest possible aeroplane around a very big engine. In September 1932 Jimmy Doolittle won the Thompson Trophy race in it and set a world speed record for landplanes, 294 mph.',
      'It was also very dangerous. Doolittle said that flying it was like balancing a pencil on the tip of a finger. Russell Boardman was killed in it in 1933, and Cecil Allen died in a racer rebuilt from its parts in 1935.',
    ],
    facts: ['"Gee Bee" is simply G.B., for Granville Brothers.', 'The body is shaped like a teardrop, wider in the middle than the engine, because a wind tunnel showed less drag that way.', 'The cockpit is right in front of the fin, so that the pilot could see better in the turns.'],
  },
  x15: {
    maker: 'North American', country: 'United States', role: 'Rocket research aircraft', mark: 'X-15', flew: 'June 1959', built: '3', crew: '1',
    engine: 'Reaction Motors XLR99 rocket, 70,400 lbf', kmh: 7274, mach: 6.7, span: 6.81, wiki: 'North_American_X-15',
    story: [
      'A B-52 carried it up and let it go; then its rocket took it to the edge of space. On 3 October 1967 William "Pete" Knight reached 4,520 mph, 6.7 times the speed of sound. No crewed powered aircraft has flown faster since.',
      'Twelve pilots made 199 flights and brought back knowledge that was used in later spacecraft. Michael Adams was killed in November 1967 when his X-15 broke up on the way down.',
    ],
    facts: ['Neil Armstrong flew it before he walked on the Moon.', 'The skin is made of a nickel alloy, Inconel X, to stand the heat.', 'It landed on skids at the back, and had to drop its lower fin first.'],
  },
  ju52: {
    maker: 'Junkers', country: 'Germany', role: 'Airliner and transport', mark: 'Ju 52/3m', flew: 'March 1932', built: '4,845', crew: '2, plus 17 passengers',
    engine: '3 × BMW 132 radials, 690 PS each', kmh: 266, span: 29.25, wiki: 'Junkers_Ju_52',
    story: [
      'The first Ju 52 had only one engine. With three it became one of the great airliners of the 1930s, able to fly from Berlin to Rome in eight hours, and more than twelve airlines used it.',
      'In World War II thousands carried troops and supplies for the German air force. It was still being built in France and Spain after the war, until 1952.',
    ],
    facts: ['The wavy metal skin makes it stiff and strong, but it also adds drag.', 'Its nicknames were "Tante Ju" (Aunt Ju) and "Iron Annie".', 'A Ju 52 and a DC-3 were the last aircraft to leave Berlin\'s Tempelhof Airport when it closed in 2008.'],
  },
  b747: {
    maker: 'Boeing', country: 'United States', role: 'Wide-body airliner', mark: '747-100', flew: 'February 1969', built: '1,574, all versions', crew: '3, plus about 366 passengers',
    engine: '4 × Pratt & Whitney JT9D turbofans', kmh: 903, pace: 'Cruising speed', mach: 0.85, span: 59.6, wiki: 'Boeing_747',
    story: [
      'Pan American wanted an airliner two and a half times the size of the Boeing 707. Joe Sutter\'s team had only 28 months to design it, and it cost so much that Boeing was said to have "bet the company" on it.',
      'Many people expected supersonic airliners to take over, so the 747 was made easy to turn into a freighter. That is why the cockpit sits up in the hump: the nose can open below it. It stayed in production for more than 50 years, until the last one was delivered in 2023.',
    ],
    facts: ['In 1991 one carried 1,087 people out of Ethiopia on a single flight, a world record.', 'The factory built for it at Everett is the largest building in the world by volume.', 'The people who built the first one were called "The Incredibles".'],
  },
  // ------------------------------------------------------------------ And ten more
  demoiselle: {
    maker: 'Santos-Dumont', country: 'France', role: 'Light sporting aeroplane', mark: 'No. 20', flew: 'November 1907', built: '50', crew: '1',
    engine: 'Darracq flat twin, 30 hp', kmh: 90, span: 5.49, wiki: 'Santos-Dumont_Demoiselle',
    story: [
      'Alberto Santos-Dumont, a Brazilian living in Paris, wanted an aeroplane anybody could own. He made it from bamboo and silk, put the engine on top of the wing and sat underneath, between the wheels. It was the first practical light aircraft, and the last aeroplane he built.',
      'He did not keep the design to himself. In June 1910 the American magazine Popular Mechanics printed the drawings, and said no machine was better for people who wanted results at the least possible expense.',
    ],
    facts: ['The name means "young lady", and also "damselfly".', 'To steer the wings, the pilot leaned. A lever sat in a pocket sewn onto the back of his jacket.', 'Roland Garros, who later gave his name to the French tennis stadium, learned to fly in one.'],
  },
  se5a: {
    maker: 'Royal Aircraft Factory', country: 'United Kingdom', role: 'Fighter', mark: 'S.E.5a', flew: 'November 1916', built: 'About 5,200', crew: '1',
    engine: 'Hispano-Suiza 8 or Wolseley Viper V8, 200 hp', kmh: 222, span: 8.11, wiki: 'Royal_Aircraft_Factory_S.E.5',
    story: [
      'It was one of the fastest fighters of the war and also one of the kindest. It was steadier than the Sopwith Camel and much safer for a new pilot, yet strong enough to dive hard. It has been called the "Spitfire of World War One".',
      'Many of the great British Empire aces flew it: Billy Bishop, Edward Mannock, Albert Ball and James McCudden. There were never enough engines, though, and for months it was in short supply.',
    ],
    facts: ['One gun fired through the propeller. The other sat on a rail above the wing and could be pulled down to reload it, or to shoot upwards.', 'McCudden tuned his own aircraft until it was 9 mph faster and could reach 20,000 feet.', 'In 1922 one of them wrote the first advertisement in the sky: "London Daily Mail", in smoke, above the Derby.'],
  },
  gotha: {
    maker: 'Gothaer Waggonfabrik', country: 'Germany', role: 'Heavy bomber', mark: 'G.IV', flew: '1916', built: '230', crew: '3',
    engine: '2 × Mercedes D.IVa, 260 hp each', kmh: 135, span: 23.7, wiki: 'Gotha_G.IV',
    story: [
      'In 1917 Gothas crossed the North Sea to bomb London, in a campaign the Germans called Operation Türkenkreuz. About 30 more were built for Austria-Hungary.',
      'Fighters usually attacked bombers from below and behind, where nobody could shoot back. The Gotha had an answer: a tunnel through the body that let the rear gunner fire down through the floor.',
    ],
    facts: ['The body was covered in plywood, so it could float for a while if it came down in the sea.', 'The two engines pushed from behind the wings instead of pulling from the front.', 'After the war the treaty ordered every Gotha destroyed. The only one known to escape had been captured by Poland, which used it.'],
  },
  s6b: {
    maker: 'Supermarine', country: 'United Kingdom', role: 'Racing seaplane', mark: 'S.6B', flew: '1931', built: '2', crew: '1',
    engine: 'Rolls-Royce R V12, 2,350 hp', kmh: 656, span: 9.14, wiki: 'Supermarine_S.6B',
    story: [
      'On 13 September 1931 John Boothman flew it round the Schneider Trophy course at 340 mph. No other country was ready to race, and Britain kept the trophy for good. Shortly afterwards George Stainforth took one to 407.5 mph, a world record.',
      'The government had withdrawn its money for the race. After a public outcry Lady Houston offered £100,000, the government changed its mind, and the team had less than nine months left to get ready.',
    ],
    facts: ['Its designer, R. J. Mitchell, went on to create the Spitfire.', 'The engine ran so hot that much of the skin was a radiator, even the floats. Mitchell called it a "flying radiator".', 'It was a seaplane because the Schneider Trophy was a race for seaplanes only.'],
  },
  vega: {
    maker: 'Lockheed', country: 'United States', role: 'Fast passenger and record aircraft', mark: 'Vega 5B', flew: 'July 1927', built: '132', crew: '1, plus 6 passengers',
    engine: 'Pratt & Whitney R-1340 Wasp radial, 450 hp', kmh: 298, span: 12.5, wiki: 'Lockheed_Vega',
    story: [
      'On 20 May 1932 Amelia Earhart took off from Newfoundland alone in her red Vega. After almost 15 hours of ice, strong wind and mechanical trouble she landed in a field in Northern Ireland. She was the first woman to fly the Atlantic by herself.',
      'Wiley Post flew another, the "Winnie Mae", around the world twice, and later used it to show that the jet stream exists.',
    ],
    facts: ['Each half of the body was pressed from plywood in a concrete mould, with a rubber balloon blown up inside to squeeze the layers together.', 'The wing has no struts or wires outside, which was rare at the time and made it fast.', 'At the National Air Races of 1929, Vegas won every speed award.'],
  },
  sbd: {
    maker: 'Douglas', country: 'United States', role: 'Naval dive bomber and scout', mark: 'SBD-5', flew: 'May 1940', built: '5,936', crew: '2',
    engine: 'Wright R-1820 Cyclone radial, 1,200 hp', kmh: 410, span: 12.66, wiki: 'Douglas_SBD_Dauntless',
    story: [
      'In June 1942, at the Battle of Midway, Dauntlesses dived on the Japanese fleet and put three aircraft carriers out of action in about six minutes. A fourth followed later that day. It changed the course of the war in the Pacific.',
      'The Navy brought in a newer dive bomber, the Helldiver, to replace it. Experience showed that the old Dauntless did the job better, and the two fought side by side.',
    ],
    facts: ['Crews said SBD stood for "Slow But Deadly".', 'The flaps are full of holes. They slow the dive without shaking the tail.', 'Its wings do not fold, unusual for a carrier aircraft. The designers chose strength instead.'],
  },
  me163: {
    maker: 'Messerschmitt', country: 'Germany', role: 'Rocket interceptor', mark: 'Me 163 B', flew: 'September 1941', built: 'About 370', crew: '1',
    engine: 'Walter HWK 109-509 rocket, 3,307 lbf', kmh: 900, span: 9.3, wiki: 'Messerschmitt_Me_163_Komet',
    story: [
      'It is the only rocket fighter that has ever gone into service. It could climb to 12,000 metres in about three minutes, and nothing the Allies had could catch it. But the fuel was gone within eight minutes at most, and then it was a glider.',
      'It shot down only about 9 to 18 aircraft, and 10 were lost in return. Many more pilots died in accidents, because the two fuels were extremely dangerous together.',
    ],
    facts: ['It dropped its wheels right after take-off and landed on a skid.', 'It was the first piloted aircraft to fly level at more than 1,000 km/h.', 'The tiny propeller on the nose does not pull it along. It turns a generator.'],
  },
  f104: {
    maker: 'Lockheed', country: 'United States', role: 'Interceptor and fighter-bomber', mark: 'F-104G', flew: 'March 1954', built: '2,578', crew: '1',
    engine: 'General Electric J79 jet with afterburner', kmh: 2459, mach: 2, span: 6.63, wiki: 'Lockheed_F-104_Starfighter',
    story: [
      'Kelly Johnson asked pilots back from Korea what they wanted. They said something small, simple and very fast. In 1958 his Starfighter became the first aircraft to hold the world records for speed, height and climb at the same time.',
      'Air forces around the world bought it, but it landed very fast and turned badly. West Germany lost 292 of its 916, and 116 pilots died. The German public called it the "Widowmaker".',
    ],
    facts: ['The front edge of the wing is so thin that ground crews put guards on it so nobody got hurt.', 'It was the first aircraft to carry the Vulcan, a cannon with six spinning barrels.', 'On the first ones the ejection seat fired downwards, because of the high tail.'],
  },
  viggen: {
    maker: 'Saab', country: 'Sweden', role: 'Strike fighter', mark: 'JA 37', flew: 'February 1967', built: '329', crew: '1',
    engine: 'Volvo RM8B turbofan with afterburner', kmh: 2231, mach: 2.1, span: 10.6, wiki: 'Saab_37_Viggen',
    story: [
      'Sweden expected its air bases to be bombed in the first hours of a war. So the Viggen was made to work from 500-metre strips of ordinary road, with only a few people to look after it.',
      'The small wings in front help it fly slowly. When the nose wheel touches the ground the engine turns its thrust round and blows forwards, and the aircraft stops very quickly.',
    ],
    facts: ['The name means both "thunderbolt" and "tufted duck". The French word for duck, "canard", is also the word for its small front wings.', 'Its computer was the first in any aircraft to use integrated circuits.', 'It is the only aircraft known to have locked its radar onto an SR-71 Blackbird.'],
  },
  constellation: {
    maker: 'Lockheed', country: 'United States', role: 'Long-range airliner', mark: 'L-1049G Super Constellation', flew: 'January 1943', built: '856, all versions', crew: '5, plus 62 to 95 passengers',
    engine: '4 × Wright R-3350 radials, 3,250 hp each', kmh: 607, span: 38.5, wiki: 'Lockheed_Constellation',
    story: [
      'The "Connie" was the first widely used airliner with a pressurised cabin, so it could fly above most of the bad weather. It began in 1939 with a request from Howard Hughes and the airline TWA, but World War II came first and the earliest ones went to the Army.',
      'In April 1944 Hughes himself helped fly one from California to Washington in under seven hours. On the way home it gave Orville Wright his last flight. He remarked that its wings were longer than his whole first flight.',
    ],
    facts: ['It has three small fins instead of one tall one, so that it could fit into the hangars airlines already had.', 'President Eisenhower\'s Constellation, Columbine II, was the first aircraft called Air Force One.', 'In 1957 a later version flew from Los Angeles to London in 18 hours and 32 minutes.'],
  },
  // ------------------------------------------------------------------ Ten more civil aircraft
  trimotor: {
    maker: 'Ford', country: 'United States', role: 'Airliner', mark: '4-AT', flew: 'June 1926', built: '199', crew: '3, plus 11 passengers',
    engine: '3 × Wright J-6 Whirlwind radials, 300 hp each', kmh: 212, span: 22.56, wiki: 'Ford_Trimotor',
    story: [
      'Henry Ford made aeroplanes as well as cars. His was all metal, with a ribbed skin like a washboard, and he called it the safest airliner around. People called it the "Tin Goose".',
      'In November 1929 Richard Byrd and his crew used one for the first flight over the South Pole. In 1932 Franklin Roosevelt used one in his campaign for president, instead of going everywhere by train.',
    ],
    facts: ['In 1930 a cow named Elm Farm Ollie flew in one, and was milked on the way. She was the first cow to fly.', 'Some instruments are outside, on the engines. The pilot reads them through the window.', 'The design was so close to the Junkers aircraft of the time that Junkers took Ford to court, and won.'],
  },
  rapide: {
    maker: 'De Havilland', country: 'United Kingdom', role: 'Small airliner', mark: 'DH.89', flew: 'April 1934', built: '727', crew: '1, plus 8 passengers',
    engine: '2 × de Havilland Gipsy Six, 200 hp each', kmh: 253, span: 14.63, wiki: 'De_Havilland_Dragon_Rapide',
    story: [
      'It was made of plywood when others were turning to metal, but it was strong and cheap to run, and small airlines loved it. After the war British airlines used it to reach the islands off Scotland, the Scilly Isles and the Channel Islands.',
      'Edward, Prince of Wales, had one of his own. When he became king in 1936 he flew to London in it, and so became the first British monarch to fly.',
    ],
    facts: ['In the war the RAF called it the Dominie, a Scottish word for a schoolteacher, because it trained navigators and radio operators.', 'In July 1936 one carried General Franco to Morocco, at the start of the Spanish Civil War. It is now in a museum in Madrid.', 'Some still take passengers on pleasure flights.'],
  },
  clipper: {
    maker: 'Boeing', country: 'United States', role: 'Long-range flying boat', mark: '314', flew: 'June 1938', built: '12', crew: '10 to 16, plus 68 passengers, or 36 in beds',
    engine: '4 × Wright R-2600 Twin Cyclone radials, 1,600 hp each', kmh: 338, span: 46.3, wiki: 'Boeing_314_Clipper',
    story: [
      'It crossed oceans like a small ship, with beds, a dining room with silver cutlery, and a private suite at the back. A return ticket from New York to Southampton cost 675 dollars, a fortune at the time.',
      'In December 1941 the Pacific Clipper was on its way to New Zealand when Japan attacked Pearl Harbor. It was too dangerous to go back the same way, so the crew went home westwards, by Asia and Africa: more than 31,500 miles. They reached New York on 6 January 1942.',
    ],
    facts: ['Engineers could reach the engines and repair them in the air. They did it 431 times in two years.', 'In January 1943 it carried Franklin Roosevelt, the first American president to fly while in office.', 'None is left: all twelve were gone by 1951.'],
  },
  an2: {
    maker: 'Antonov', country: 'Soviet Union', role: 'Transport and farm aircraft', mark: 'An-2', flew: 'August 1947', built: 'More than 18,000', crew: '1 or 2, plus 12 passengers',
    engine: 'Shvetsov ASh-62 radial, 1,000 hp', kmh: 258, span: 18.18, wiki: 'Antonov_An-2',
    story: [
      'It was designed for forests and farms, when biplanes already looked old-fashioned. But it could carry a big load out of a short, rough field, and that is what people needed. It has sprayed crops, fought fires, carried patients and dropped parachutists.',
      'It flies very slowly indeed. In a strong wind it can even go backwards over the ground, still under control.',
    ],
    facts: ['It was built for 45 years, a record for any aircraft at the time.', 'The manual gives no stalling speed. If the engine fails in the dark, the pilot pulls the stick right back and it sinks about as fast as a parachute.', 'Slats on the front of the wing open by themselves when it slows down. Springs push them out.'],
  },
  comet: {
    maker: 'De Havilland', country: 'United Kingdom', role: 'Jet airliner', mark: 'Comet 4', flew: 'July 1949', built: '114, all versions', crew: '4, plus 56 to 116 passengers',
    engine: '4 × Rolls-Royce Avon jets, 10,500 lbf each', kmh: 840, pace: 'Cruising speed', span: 35.05, wiki: 'De_Havilland_Comet',
    story: [
      'On 2 May 1952 a Comet took off from London for Johannesburg with the first passengers ever to pay for a flight in a jet airliner. It was faster, smoother and quieter than anything else.',
      'Then two of them broke up in the air in 1954. Engineers put a whole fuselage in a tank of water and filled and emptied it again and again until it split. The cause was metal fatigue: the skin had worn out from being stretched on every flight. Everybody who builds airliners learned from it.',
    ],
    facts: ['The stronger Comet 4 opened the first regular jet service across the Atlantic, on 4 October 1958.', 'The engines are hidden inside the wing, next to the body.', 'The RAF\'s Nimrod, made from it, flew until 2011.'],
  },
  b707: {
    maker: 'Boeing', country: 'United States', role: 'Jet airliner', mark: '707-320B', flew: 'December 1957', built: '1,010, with the smaller 720', crew: '3, plus up to 194 passengers',
    engine: '4 × Pratt & Whitney JT3D turbofans, 19,000 lbf each', kmh: 885, pace: 'Cruising speed', span: 44.42, wiki: 'Boeing_707',
    story: [
      'It was not the first jet airliner, but it was the first that went everywhere, and it is often said to have begun the Jet Age. It dominated air travel all through the 1960s.',
      'In August 1955, showing off the prototype over Lake Washington near Seattle, the test pilot Tex Johnston rolled it right over. He told the head of Boeing that he was selling aeroplanes. He was told not to do it again.',
    ],
    facts: ['Presidents of the United States flew in special ones from 1962 to 1990.', 'The body is as wide as that of the later 727 and 737: three seats each side of the aisle.', 'Two of the presidents\' 707s are in museums, one near Dayton, Ohio, and one at the Reagan library in California.'],
  },
  twinotter: {
    maker: 'De Havilland Canada', country: 'Canada', role: 'Bush plane and small airliner', mark: 'DHC-6-300', flew: 'May 1965', built: 'About 1,000, and still in production', crew: '1 or 2, plus 20 passengers',
    engine: '2 × Pratt & Whitney Canada PT6A turboprops, 620 hp each', kmh: 337, pace: 'Cruising speed', span: 19.8, wiki: 'De_Havilland_Canada_DHC-6_Twin_Otter',
    story: [
      'It goes where there is hardly a runway: gravel, snow, water or sand. On the Scottish island of Barra the airliner from Glasgow lands on the beach.',
      'Production ended in 1988, but nothing else could do the same job so well. Another Canadian company, Viking Air, bought the rights and began to build it again twenty years later.',
    ],
    facts: ['In June 2016 Twin Otters flew to the South Pole in the middle of winter to bring out two sick people.', 'It can wear wheels, skis or floats.', 'When the flaps go down the ailerons droop with them, to help it fly slowly.'],
  },
  sr22: {
    maker: 'Cirrus', country: 'United States', role: 'Light aircraft', mark: 'SR22', flew: 'Approved in November 2000', built: '8,785 by 2025', crew: '1, plus 3 or 4 passengers',
    engine: 'Continental IO-550-N flat six, 310 hp', kmh: 339, pace: 'Cruising speed', span: 11.68, wiki: 'Cirrus_SR22',
    story: [
      'Behind the cabin is a parachute for the whole aeroplane. If everything goes wrong, the pilot pulls a handle, a rocket pulls the parachute out, and the aircraft floats down with everybody in it. By September 2018 pilots of the SR22 and its sister had used it 79 times, and 163 people had lived.',
      'It has been the best-selling aircraft of its kind every year since 2003.',
    ],
    facts: ['It is moulded from composite materials, not built from metal sheets.', 'In 2003 it was the first light aircraft with screens in place of dials as standard.', 'The pilot steers with a handle at the side, not with a wheel in front.'],
  },
  cl415: {
    maker: 'Canadair', country: 'Canada', role: 'Water bomber', mark: 'CL-415', flew: 'December 1993', built: '95', crew: '2',
    engine: '2 × Pratt & Whitney Canada PW123AF turboprops, 2,380 hp each', kmh: 359, span: 28.4, wiki: 'Canadair_CL-415',
    story: [
      'It is made to fight forest fires. It skims over a lake without stopping, scoops up 6,137 litres of water in twelve seconds, climbs away and drops it on the flames. Then it goes back for more.',
      'Its older brother, the CL-215 of the 1960s, was the first aircraft designed from the start as a water bomber. Italy, France, Greece, Spain, Croatia and Canada all depend on these yellow aircraft in summer.',
    ],
    facts: ['It can mix foam into the water, to make it work better.', 'It needs only 410 metres of water to fill up, and it can turn while it scoops.', 'A new version, the DHC-515, is being built in Calgary.'],
  },
  a380: {
    maker: 'Airbus', country: 'France, Germany, Spain and the United Kingdom', role: 'Double-deck airliner', mark: 'A380-800', flew: 'April 2005', built: '254', crew: '2, plus about 525 passengers',
    engine: '4 × Rolls-Royce Trent 900 or Engine Alliance GP7200 turbofans', kmh: 903, pace: 'Cruising speed', mach: 0.85, span: 79.75, wiki: 'Airbus_A380',
    story: [
      'It is the largest airliner in the world, and the only jet with two full decks from front to back. Pieces came from four countries by ship, by barge and then in huge road convoys, to be put together in Toulouse.',
      'Production ended in 2021 after 254 aircraft, and Airbus never got back what it had cost. By then the A380 had made more than 800,000 flights without a single death.',
    ],
    facts: ['In a test in 2006, 873 people got out in the dark in 78 seconds, with half the doors blocked.', 'The test pilot said that flying it was "like handling a bicycle".', 'The wings would be better if they were 90 metres across, but airports only have room for 80.'],
  },
  an225: {
    maker: 'Antonov', country: 'Soviet Union, later Ukraine', role: 'Giant cargo aircraft', mark: 'An-225 Mriya', flew: 'December 1988', built: '1', crew: '6',
    engine: '6 × Progress D-18T turbofans, 51,600 lbf each', kmh: 850, span: 88.4, wiki: 'Antonov_An-225_Mriya',
    story: [
      'It was built to carry the Soviet space shuttle, Buran, on its back. When the space programme ended it had no work, and it stood for years without its engines. In 2001 it came back as a cargo aircraft, for things that nothing else could lift: generators, wind turbine blades, even railway engines.',
      'Mriya means "dream" in Ukrainian. There was only one, and crowds came to airports just to see it. It was destroyed in its hangar near Kyiv in February 2022, in the first days of the Russian invasion. Ukraine has said that it wants to finish a second one, begun in the 1980s.',
    ],
    facts: ['It is the heaviest aircraft ever built: up to 640 tonnes at take-off, on 32 wheels.', 'The hold is 43 metres long, longer than the first flight of the Wright brothers.', 'It has two fins, far apart, because a shuttle on its back would spoil the air for one in the middle.'],
  },
  stipa: {
    maker: 'Caproni', country: 'Italy', role: 'Experimental aircraft', mark: 'Stipa-Caproni', flew: 'October 1932', built: '1', crew: '1 or 2',
    engine: 'de Havilland Gipsy III, 120 hp', kmh: 133, span: 14.3, wiki: 'Stipa-Caproni',
    story: [
      'Luigi Stipa had a simple idea: put the propeller inside a tube, and shape the tube so that it squeezes the air and throws it out faster. So the whole body of his aeroplane was a barrel, open at both ends, with the engine in the middle and the crew in a hump on top.',
      'It worked, in its way. The tube did make the propeller pull better, and the aircraft was quiet and very steady. But a barrel that fat has a lot of drag, so it was no faster than an ordinary aeroplane. The air force lost interest, and only one was ever made.',
    ],
    facts: ['It came down so slowly that it could land at only 68 km/h.', 'The rudder and elevators sit in the blast from the tube, which made it very steady.', 'Stipa wanted the tubes for a huge flying wing with many engines. This one was only the test.'],
  },
  ca60: {
    maker: 'Caproni', country: 'Italy', role: 'Flying boat airliner', mark: 'Ca.60 Transaereo', flew: 'Early 1921', built: '1', crew: '8, and 100 passengers',
    engine: '8 × Liberty L-12, 400 hp each', kmh: 130, pace: 'Cruising speed', span: 30.5, wiki: 'Caproni_Ca.60',
    story: [
      'Gianni Caproni wanted to carry a hundred people across the Atlantic. His answer was a houseboat with big windows, hung under three sets of triple wings taken from his bombers: nine wings and eight engines in all. It was built beside Lake Maggiore, in northern Italy.',
      'On its first flight it only just left the water. On the second, on 4 March 1921, it climbed, dropped its nose and hit the lake. The great machine broke up, and it was too expensive to build again.',
    ],
    facts: ['Sandbags stood in for the passengers. They may have slid to the back and made it crash.', 'Four engines pull and four push.', 'A few pieces survive in museums in Italy, with one of the engines.'],
  },
  v173: {
    maker: 'Vought', country: 'United States', role: 'Experimental aircraft', mark: 'V-173', flew: 'November 1942', built: '1', crew: '1',
    engine: '2 × Continental A-80, 80 hp each', kmh: 222, span: 7.1, wiki: 'Vought_V-173',
    story: [
      'Charles Zimmerman thought that a nearly round wing could fly very slowly if huge propellers at its corners blew air over all of it. The US Navy liked that, because such an aircraft could work from small ships. The V-173 proved him right in 190 flights.',
      'Pilots found it almost impossible to stall. A much stronger fighter version, the XF5U, was built next, but by then the jets had come, and that was the end of it. The V-173 itself was kept, and volunteers have restored it.',
    ],
    facts: ['People in Connecticut who saw it overhead reported a flying saucer.', 'Charles Lindbergh, of the Spirit of St. Louis, flew it and found it easy.', 'Once it had to land on a beach. The pilot braked hard to miss two bathers, and it flipped onto its back, hardly damaged.'],
  },
  bv141: {
    maker: 'Blohm & Voss', country: 'Germany', role: 'Reconnaissance aircraft', mark: 'BV 141 B', flew: 'February 1938', built: 'About 28', crew: '3',
    engine: 'BMW 801, 1,540 hp', kmh: 368, span: 17.45, wiki: 'Blohm_%26_Voss_BV_141',
    story: [
      'The German air force asked for a single-engined aircraft with a view in every direction. An engine in the nose blocks the view, so Richard Vogt moved the crew out to one side, into a glass cabin of their own. The engine and the tail stayed on the other side.',
      'It looks as if it should fly in circles, but the twist of the propeller helped to balance the weight, and it handled well. The air force still chose the more ordinary Focke-Wulf Fw 189, and only about 28 were built.',
    ],
    facts: ['The tailplane is missing on one side, to give the rear gunner a clear view.', 'The ministry was so doubtful that the company had to pay for the first one itself.', 'None are left, though the Allies captured some and studied them.'],
  },
  k7: {
    maker: 'Kalinin', country: 'Soviet Union', role: 'Heavy bomber and transport', mark: 'K-7', flew: 'August 1933', built: '1', crew: 'At least 11',
    engine: '7 × Mikulin AM-34, 750 hp each', kmh: 225, span: 53, wiki: 'Kalinin_K-7',
    story: [
      'The K-7 was one of the biggest aircraft of its time. The wing was more than two metres thick, with room inside for passengers. Six engines pulled and one pushed, and the wheels sat in two huge pods below the wing, together with some of the gunners.',
      'From the start it shook badly in flight. On 21 November 1933 one of the tail booms broke, and it crashed near Kharkiv. Fourteen people on board died, and one on the ground. Two more were ordered, but the work was stopped in 1935.',
    ],
    facts: ['As an airliner it would have had seats for 120 people inside the wing.', 'It shook because the frame hummed along with its engines, which few people understood then.', 'Its designer, Konstantin Kalinin, built it in Kharkiv, in Ukraine.'],
  },
  xp55: {
    maker: 'Curtiss-Wright', country: 'United States', role: 'Experimental fighter', mark: 'XP-55 Ascender', flew: 'July 1943', built: '3', crew: '1',
    engine: 'Allison V-1710, 1,275 hp', kmh: 628, span: 12.37, wiki: 'Curtiss-Wright_XP-55_Ascender',
    story: [
      'In 1940 the US Army asked for fighters that broke with the usual shape. Curtiss-Wright put the engine and propeller at the back, the elevator on the nose, and the fins out on swept wings. That left the nose free for four heavy guns.',
      'It was not fast enough, and it could stall without warning. On 15 November 1943 the first one flipped onto its back and fell 16,000 feet before the pilot, Harvey Gray, got out by parachute. The jets were coming, and the idea was dropped.',
    ],
    facts: ['The pilot had a lever to throw off the propeller before jumping out, so as not to hit it.', 'The pilots soon found a ruder way to say Ascender.', 'One of the three survives, in a museum in Kalamazoo, Michigan.'],
  },
  avrocar: {
    maker: 'Avro Canada', country: 'Canada, for the United States', role: 'Experimental flying saucer', mark: 'VZ-9 Avrocar', flew: 'November 1959', built: '2', crew: '2',
    engine: '3 × Continental J69 jets, 660 lbf each', kmh: 56, span: 5.5, wiki: 'Avro_Canada_VZ-9_Avrocar',
    story: [
      'This one is real. Three small jets spin a fan in the middle, and the air is led out to a ring of slots round the edge. The US Army hoped for a flying jeep, and the Air Force for a supersonic saucer that needed no runway.',
      'A metre above the ground it sat on a cushion of air. Any higher, and it began to rock and roll in a way that nobody could stop; the crew called it hubcapping. It was supposed to reach 480 km/h and managed about 56. The project ended in 1961.',
    ],
    facts: ['The two crew sit far apart, each under a bubble of their own.', 'The figure for top speed is what it really did, not what was promised.', 'Both of them survive, and both are in museums in the United States.'],
  },
  ad1: {
    maker: 'Ames Industrial for NASA', country: 'United States', role: 'Research aircraft', mark: 'AD-1', flew: 'December 1979', built: '1', crew: '1',
    engine: '2 × Microturbo TRS18 jets, 220 lbf each', kmh: 322, span: 9.85, wiki: 'NASA_AD-1',
    story: [
      'A swept wing is good for going fast, and a straight one for going slowly. Robert Jones of NASA had an odd way to have both: one straight wing on a pivot, which turns until one tip points forward and the other back.',
      'The AD-1 was a small, cheap aircraft to try it out. In 79 flights the wing was turned little by little, up to 60 degrees. It flew, but beyond 45 degrees it became hard to handle. Nobody has yet built an airliner that way.',
    ],
    facts: ['The right wingtip is the one that goes forward.', 'It is made of fibreglass and plastic with a core of foam.', 'Richard Vogt, who drew the lopsided BV 141, had drawn a jet with a wing like this during the war.'],
  },
  xf85: {
    maker: 'McDonnell', country: 'United States', role: 'Parasite fighter', mark: 'XF-85 Goblin', flew: 'August 1948', built: '2', crew: '1',
    engine: 'Westinghouse J34 jet, 3,000 lbf', kmh: 1046, pace: 'Estimated speed', span: 6.43, wiki: 'McDonnell_XF-85_Goblin',
    story: [
      'Bombers of the 1940s flew much further than any fighter that could protect them. So a B-36 was to carry its own fighter in the bomb bay. The Goblin would drop out, fight, and then hook itself back onto a trapeze under the bomber.',
      'Dropping it was easy. Hooking on again was not: the air under the big bomber threw the little jet about, and on the first try it smashed its canopy on the trapeze. If test pilots found it so hard, others would have no chance. It was cancelled in 1949.',
    ],
    facts: ['It is under five metres long, so that a whole fighter could hang inside a bomber.', 'It has no wheels, only a steel skid for emergencies.', 'When it missed the hook, the pilot had to land it on its belly on a dry lake.'],
  },
  coleoptere: {
    maker: 'SNECMA', country: 'France', role: 'Experimental vertical take-off aircraft', mark: 'C.450 Coléoptère', flew: 'May 1959', built: '1', crew: '1',
    engine: 'SNECMA Atar 101E jet, 8,200 lbf', kmh: 0, span: 4.51, wiki: 'SNECMA_Col%C3%A9opt%C3%A8re',
    story: [
      'Coléoptère means beetle. The wing is a ring round the body, and the whole aircraft stands on its tail, to go straight up on the thrust of its jet. In the air it was meant to tip forward and fly on like any other aircraft.',
      'Hovering went quite well, up to 800 metres. On its ninth flight, on 25 July 1959, the pilot Auguste Morel began to lean it over. It started to swing about and lost height, and he ejected close to the ground, badly hurt. The only Coléoptère was destroyed.',
    ],
    facts: ['The seat tilts, so that the pilot can sit nearly upright while hovering.', 'On one flight it hovered in front of an audience.', 'It never flew forwards properly, so nobody knows its top speed.'],
  },
  pogo: {
    maker: 'Convair', country: 'United States', role: 'Experimental vertical take-off fighter', mark: 'XFY-1 Pogo', flew: 'August 1954', built: '1 flown', crew: '1',
    engine: 'Allison YT40 turboprop, 5,100 hp', kmh: 982, pace: 'Estimated speed', span: 8.43, wiki: 'Convair_XFY_Pogo',
    story: [
      'The US Navy wanted a fighter that could live on any small ship. The Pogo stands on its tail on four little castors. Two big propellers, turning opposite ways, pull it straight up, and then it leans over and flies away.',
      'James "Skeets" Coleman did all of that, and landed on the tail again. But coming down he had to look back over his shoulder and feel for the ground, and few ordinary pilots could have learned it on a moving deck. The jets were also much faster, and the project ended.',
    ],
    facts: ['At first it was tried out inside a huge airship hangar, held by safety cables.', 'The seat tips forward by 45 degrees when the aircraft stands up.', 'It could not slow down quickly: it had no air brakes at all.'],
  },
  h4: {
    maker: 'Hughes Aircraft', country: 'United States', role: 'Transport flying boat', mark: 'H-4 Hercules', flew: '2 November 1947', built: '1', crew: '3',
    engine: '8 × Pratt & Whitney R-4360, 3,000 hp each', kmh: 402, pace: 'Cruising speed', span: 97.5, wiki: 'Hughes_H-4_Hercules',
    story: [
      'In 1942 submarines were sinking the ships that carried soldiers to Europe. The answer was to be a flying boat for 750 of them. Metal was scarce, so Howard Hughes built it of wood, and the newspapers called it the Spruce Goose. He hated that. It is mostly birch.',
      'It was not ready until the war was over, and politicians asked where the money had gone. Hughes took it out on the water off California, to taxi, he said. Then he lifted it off, flew for 26 seconds and about a mile, and put it down. It never flew again.',
    ],
    facts: ['No aircraft with a wider wing flew until the Stratolaunch in 2019.', 'Hughes had told the politicians that if it failed to fly, he would leave the country.', 'It is in a museum in McMinnville, Oregon, still in good condition.'],
  },
  x3: {
    maker: 'Douglas', country: 'United States', role: 'Research aircraft', mark: 'X-3 Stiletto', flew: 'October 1952', built: '1', crew: '1',
    engine: '2 × Westinghouse J34 jets, 4,900 lbf each', kmh: 1136, mach: 0.987, span: 6.91, wiki: 'Douglas_X-3_Stiletto',
    story: [
      'It looks like the fastest aircraft of its day, and it was meant to be: it was to cruise at twice the speed of sound. But the engines it was designed for grew too big to fit, and it had to fly with much weaker ones.',
      'In level flight it could not even reach Mach 1; it needed a dive for that. It was still useful. It showed how a long, thin aircraft can suddenly tumble in a roll, and its short, sharp wings helped Lockheed to design the F-104 Starfighter.',
    ],
    facts: ['It needed 420 km/h to leave the ground, so better tyres had to be invented.', 'It was among the first aircraft with large parts made of titanium.', 'Joe Walker, who later flew the X-15 into space, nearly lost control of it in 1954.'],
  },
  hl10: {
    maker: 'Northrop, for NASA', country: 'United States', role: 'Lifting body', mark: 'HL-10', flew: 'December 1966', built: '1', crew: '1',
    engine: 'Reaction Motors XLR11 rocket, 8,000 lbf', kmh: 1976, mach: 1.86, span: 4.15, wiki: 'Northrop_HL-10',
    story: [
      'Can something shaped to come back from space also land like an aircraft? NASA built several fat machines without wings to find out. The body itself makes the lift. The HL-10 was carried up under the wing of a B-52 and dropped.',
      'Of the three heavy ones that NASA tried, it was judged the best to fly. In 1970 it became both the fastest and the highest of its kind: Mach 1.86, and more than 27 kilometres up. Shapes like it were among the first ideas for the Space Shuttle.',
    ],
    facts: ['Its rocket burned for about 100 seconds; after that it was a glider.', 'In The Six Million Dollar Man it is the aircraft that Steve Austin crashes.', 'HL stands for horizontal landing.'],
  },
  xf84h: {
    maker: 'Republic', country: 'United States', role: 'Experimental turboprop fighter', mark: 'XF-84H', flew: 'July 1955', built: '2', crew: '1',
    engine: 'Allison XT40 turboprop, 5,850 hp', kmh: 837, span: 10.18, wiki: 'Republic_XF-84H_Thunderscreech',
    story: [
      'Early jets needed long runways and drank a lot of fuel, so Republic tried a jet fighter with a propeller. To keep up with the speed, the short, wide blades had to turn very fast. Their tips went faster than sound even with the aircraft standing still.',
      'Each blade sent out one sonic boom after another. The noise is said to have been heard 40 kilometres away, and it made people on the ground sick. The engine broke down again and again: one pilot flew it 11 times, and 10 of those ended in a forced landing.',
    ],
    facts: ['It may be the loudest aircraft ever built.', 'A small fin behind the cockpit was there to fight the twist of the propeller.', 'Another pilot flew it once and refused ever to do it again.'],
  },
  yb49: {
    maker: 'Northrop', country: 'United States', role: 'Jet bomber', mark: 'YB-49', flew: 'October 1947', built: '2, and one YRB-49A', crew: '6',
    engine: '8 × Allison J35 jets, 4,000 lbf each', kmh: 793, span: 52.4, wiki: 'Northrop_YB-49',
    story: [
      'Jack Northrop believed all his life that an aircraft should be nothing but wing: no body and no tail, only the part that lifts. The YB-49 was his propeller-driven flying wing with eight jets put in. It was fast and beautiful, but hard to hold steady while aiming bombs.',
      'In June 1948 one broke up in the air and killed its crew of five. One of them was Glen Edwards, and Edwards Air Force Base is named after him. The flying wings were cancelled and scrapped. Forty years later the B-2 took up the same shape, with the same span.',
    ],
    facts: ['Radar had trouble seeing it, though nobody had planned that.', 'In the film The War of the Worlds, of 1953, it drops an atomic bomb on the Martians.', 'The four small fins do the job that the propeller housings had done before.'],
  },
  vva14: {
    maker: 'Bartini and Beriev', country: 'Soviet Union', role: 'Experimental amphibious aircraft', mark: 'VVA-14', flew: 'September 1972', built: '2', crew: '3',
    engine: '2 × Soloviev D-30M turbofans, 15,000 lbf each', kmh: 760, span: 30, wiki: 'Bartini_Beriev_VVA-14',
    story: [
      'Robert Bartini, born in Austria-Hungary, designed it to hunt American submarines. It was to do everything: rise straight up from the sea on twelve lift engines, skim the waves on a cushion of air, or fly high like a normal aircraft.',
      'The lift engines never came, so it never went straight up. It did fly 107 times, with pontoons that made it a boat. After Bartini died in 1974 the work slowed down and then stopped. What is left lies in pieces in a museum near Moscow.',
    ],
    facts: ['It was painted like an Aeroflot airliner, so that nobody would suspect a military aircraft.', 'The housing on its back was made for the lift engines that never arrived.', 'Its number, CCCP-10687, can still be read on what is left of it.'],
  },
  tacitblue: {
    maker: 'Northrop', country: 'United States', role: 'Secret stealth research aircraft', mark: 'Tacit Blue', flew: 'February 1982', built: '1', crew: '1',
    engine: '2 × Garrett ATF3 turbofans, 5,440 lbf each', kmh: 463, span: 14.7, wiki: 'Northrop_Tacit_Blue',
    story: [
      'The first stealth aircraft were all flat panels. Tacit Blue was the first to hide from radar with curves. It carried a radar of its own to watch a battlefield from close by, and the box shape is there to hold its big antenna.',
      'People who worked on it called it the whale, or the alien school bus. It flew 135 times in the Nevada desert, and nobody outside knew that it existed until 1996. What was learned went into the B-2 bomber and into the E-8 radar aircraft.',
    ],
    facts: ['It was so unsteady that it could only fly with the help of computers.', 'Both engines breathe through one opening in the roof.', 'It is now in the US Air Force museum in Dayton, Ohio.'],
  },
  x29: {
    maker: 'Grumman', country: 'United States', role: 'Research aircraft', mark: 'X-29A', flew: 'December 1984', built: '2', crew: '1',
    engine: 'General Electric F404 turbofan, 16,000 lbf', kmh: 1770, mach: 1.6, span: 8.29, wiki: 'Grumman_X-29',
    story: [
      'Wings swept forward keep a grip on the air when an aircraft is pulled up steeply, where ordinary ones let go. The trouble is that the air tries to twist them off. Only with carbon fibre could they be made stiff enough.',
      'The X-29 was so unstable that no human could fly it alone. Three computers corrected it up to 40 times a second, and voted if they did not agree. The two of them flew 242 times by 1991, and could still be controlled with the nose pointing very steeply up.',
    ],
    facts: ['The front end comes from an old F-5 fighter, and the main wheels from an F-16.', 'The small wings in front share the work of lifting.', 'If all three computers had failed at once, it would have broken up in an instant.'],
  },
  xb70: {
    maker: 'North American', country: 'United States', role: 'Supersonic bomber', mark: 'XB-70A Valkyrie', flew: 'September 1964', built: '2', crew: '2',
    engine: '6 × General Electric YJ93 jets, 28,000 lbf each', kmh: 3310, mach: 3.1, span: 32, wiki: 'North_American_XB-70_Valkyrie',
    story: [
      'It was to fly so high and so fast that nothing could catch it: over 20 kilometres up, at three times the speed of sound. At that speed it folds its wingtips down and rides on its own shock wave, like a surfer.',
      'By the time it flew, missiles could reach it, and it had already been cancelled as a bomber. The two aircraft were used for research. In 1966 the second was lost with two pilots\' lives when an F-104 touched it during a flight for photographs. The first is in a museum in Ohio.',
    ],
    facts: ['It once flew at Mach 3.05, 22 kilometres up.', 'The shock wave gives it about five per cent of its lift for nothing.', 'It is one of the reasons why the Soviet Union built the very fast MiG-25.'],
  },
  b737: {
    maker: 'Boeing', country: 'United States', role: 'Airliner', mark: '737-800', flew: 'April 1967', built: 'More than 12,800 of all 737s', crew: '2, plus up to 189 passengers',
    engine: '2 × CFM56-7B turbofans, 27,000 lbf each', kmh: 837, pace: 'Cruising speed', mach: 0.785, span: 35.79, wiki: 'Boeing_737',
    story: [
      'Boeing wanted a small jet for short trips, and drew it round the same six-seat rows as its big 707. The engines went close under the wings, so that the aircraft could sit low and be easy to load. It first flew in 1967 and has been built ever since, in four generations.',
      'For decades nothing sold better. Then the Airbus A320 overtook it, first in orders and in 2025 in deliveries. The newest version, the 737 MAX, was grounded around the world for twenty months after two crashes that killed everyone on board.',
    ],
    facts: ['It is so low that bigger engines did not fit. They were moved forward and flattened underneath, and people call the shape a hamster pouch.', 'The main wheels have no full doors. You can see the tyres from below in flight.', 'There was a kit for landing on gravel, used in Alaska and northern Canada.'],
  },
  a320: {
    maker: 'Airbus', country: 'France, Germany, Spain and the United Kingdom', role: 'Airliner', mark: 'A320-200', flew: 'February 1987', built: 'More than 13,000 of the family', crew: '2, plus 150 to 186 passengers',
    engine: '2 × CFM56-5 or IAE V2500 turbofans', kmh: 829, pace: 'Cruising speed', mach: 0.78, span: 34.1, wiki: 'Airbus_A320_family',
    story: [
      'Airbus had to beat the Boeing 737, which was twenty years older, so it made the cabin a little wider and the cockpit completely new. The pilot moves a small stick at the side, and computers work out what the wings and tail should do.',
      'It was the first airliner flown that way by digital computers. They also keep the pilot from asking for something dangerous. Today it is the best-selling airliner ever built, with a shorter A318 and A319 and a longer A321.',
    ],
    facts: ['The Prince and Princess of Wales were there when the first one was shown in 1987.', 'Its first flight lasted 3 hours and 23 minutes.', 'India bought a special version with extra wheels, for simple airfields.'],
  },
  b787: {
    maker: 'Boeing', country: 'United States', role: 'Long-range airliner', mark: '787-8 Dreamliner', flew: 'December 2009', built: 'More than 1,300', crew: '2, plus about 248 passengers',
    engine: '2 × General Electric GEnx or Rolls-Royce Trent 1000 turbofans', kmh: 903, pace: 'Cruising speed', mach: 0.85, span: 60.12, wiki: 'Boeing_787_Dreamliner',
    story: [
      'Most airliners are made of aluminium. Half the weight of this one is carbon fibre and other composites, the first airliner built mainly that way. It was planned to burn a fifth less fuel than a Boeing 767, so that airlines could link distant cities without a stop.',
      'It was more than three years late, and in January 2013 all of them had to stop flying for three months because batteries had caught fire. Since then it has opened many long routes, such as Perth to London without a stop.',
    ],
    facts: ['People voted on the name: Dreamliner won against eLiner, Global Cruiser and Stratoclimber.', 'The windows have no blinds. A button makes the glass darker.', 'In a test the wings were bent upwards by about 7.6 metres, and held.'],
  },
  b29: {
    maker: 'Boeing', country: 'United States', role: 'Long-range heavy bomber', mark: 'B-29 Superfortress', flew: 'September 1942', built: '3,970', crew: '11',
    engine: '4 × Wright R-3350 Duplex-Cyclone, 2,200 hp each', kmh: 575, span: 43.05, wiki: 'Boeing_B-29_Superfortress',
    story: [
      'It was one of the largest aircraft of the war, and the crew sat in pressurised cabins, so they could work without heavy masks high up. The gun turrets had nobody in them: gunners aimed from windows elsewhere, and computers worked out where to shoot.',
      'From late 1944 it bombed Japan from the Mariana Islands. One night of fire raids on Tokyo in March 1945 was the most destructive air raid in history. In August two B-29s dropped the atomic bombs on Hiroshima and Nagasaki. No other type has ever used nuclear weapons in war.',
    ],
    facts: ['The programme cost more than the project that made the atomic bomb.', 'The crew crawled through a long tunnel over the bomb bays to get from front to back.', 'The Soviet Union copied it and built 847 of the copy, the Tupolev Tu-4.', 'Two still fly: FIFI and Doc.'],
  },
  hellcat: {
    maker: 'Grumman', country: 'United States', role: 'Carrier fighter', mark: 'F6F-5 Hellcat', flew: 'June 1942', built: '12,275', crew: '1',
    engine: 'Pratt & Whitney R-2800 Double Wasp, 2,200 hp', kmh: 629, span: 13.06, wiki: 'Grumman_F6F_Hellcat',
    story: [
      'The Hellcat was made to beat the Zero, and to be easy to fly from a ship. It had the same engine as the Corsair in a simpler, bigger aircraft that new pilots could manage. It was built to be hit and still bring its pilot home.',
      'It first fought in August 1943. Navy and Marine pilots claimed 5,163 victories in it, more than half of all theirs in the war. In June 1944, in the Philippine Sea, so many Japanese aircraft fell that crews called it the Great Marianas Turkey Shoot.',
    ],
    facts: ['All 12,275 were built in just over two years.', 'David McCampbell, the US Navy\'s best ace, won all 34 of his victories in one.', 'The Blue Angels display team started with Hellcats in 1946.', 'Its wings fold back along the body, to save room on the ship.'],
  },
  b24: {
    maker: 'Consolidated', country: 'United States', role: 'Heavy bomber', mark: 'B-24J Liberator', flew: 'December 1939', built: 'More than 18,000', crew: '11',
    engine: '4 × Pratt & Whitney R-1830 Twin Wasp, 1,200 hp each', kmh: 478, span: 33.53, wiki: 'Consolidated_B-24_Liberator',
    story: [
      'The army asked Consolidated to build B-17s. The company offered a newer design instead, with a long, thin wing that let it fly farther and faster. It was harder to fly than the B-17 and less able to take damage, and many crews liked the older one better.',
      'But it reached places that others could not. Over the middle of the Atlantic it hunted the submarines that had been safe there. On 1 August 1943, 177 of them flew at treetop height to the oil refineries of Ploiești in Romania, and 54 were lost.',
    ],
    facts: ['No other bomber, and no other American military aircraft, was built in such numbers.', 'At its busiest, Ford\'s factory at Willow Run finished one every hour.', 'The bomb doors roll up the sides like the lid of an old desk.', 'The film star James Stewart led a squadron of them.'],
  },
  mig29: {
    maker: 'Mikoyan', country: 'Soviet Union', role: 'Fighter', mark: 'MiG-29A', flew: 'October 1977', built: 'More than 1,600', crew: '1',
    engine: '2 × Klimov RD-33, 18,300 lbf each with afterburner', kmh: 2450, mach: 2.3, span: 11.36, wiki: 'Mikoyan_MiG-29',
    story: [
      'The Soviet Union wanted an answer to the new American F-15 and F-16, and ordered two: the big Su-27, and this smaller, cheaper one to work close to the front. The pilot could aim a missile just by looking at the target, with a sight on the helmet.',
      'When it was first shown in the West, in the late 1980s, people were amazed at how tightly it turned. After Germany was reunited, the West German air force found itself with 24 of them, and flew them in practice fights against American jets.',
    ],
    facts: ['On rough airfields it shuts its intakes and breathes through slots on top of the wing roots, so that it does not swallow stones.', 'NATO calls it Fulcrum.', 'More than 30 countries have flown it.'],
  },
  c130: {
    maker: 'Lockheed', country: 'United States', role: 'Transport', mark: 'C-130H Hercules', flew: 'August 1954', built: 'More than 2,700', crew: '5',
    engine: '4 × Allison T56 turboprops, 4,590 hp each', kmh: 593, span: 40.41, wiki: 'Lockheed_C-130_Hercules',
    story: [
      'The US Air Force needed a truck that could fly: a big square hold with a ramp at the back, and wheels that could cope with a rough strip. Lockheed\'s most famous designer, Kelly Johnson, hated the plan, and said that it would destroy the company. He signed it anyway.',
      'It has been built for more than seventy years, longer than any other military aircraft. It has carried soldiers, food, patients and fire-fighting water, flown into hurricanes, and landed on ice on skis. The AC-130 gunship is one of its many relatives.',
    ],
    facts: ['In 1963 one landed on the aircraft carrier Forrestal 21 times, without a hook. It is still the largest aircraft to have done it.', 'In 1975 one took off from Saigon with 452 people on board.', 'The Blue Angels have one, called Fat Albert, to carry their gear.'],
  },
  u2: {
    maker: 'Lockheed', country: 'United States', role: 'High-altitude spyplane', mark: 'U-2S Dragon Lady', flew: 'August 1955', built: '104', crew: '1',
    engine: 'General Electric F118 turbofan, 17,000 lbf', kmh: 765, pace: 'Cruising speed', span: 31.4, wiki: 'Lockheed_U-2',
    story: [
      'It is a glider with a jet engine. The long wings carry it above 21 kilometres, about twice as high as airliners, where the pilot needs a space suit. From 1956 it photographed the Soviet Union. In 1960 a missile brought down Francis Gary Powers, and the secret was out.',
      'In 1962 its photographs showed the Soviet missiles in Cuba, and another pilot, Rudolf Anderson, was shot down and killed. The U-2 has outlived many aircraft meant to replace it, and has flown for the CIA, the US Air Force and NASA.',
    ],
    facts: ['On landing, a second pilot races behind it in a car and calls out the height.', 'It balances on two sets of wheels in a line. Little props called pogos hold up the wings and fall off at take-off.', 'High up, the early ones had only 19 km/h between too fast and too slow.', 'The CIA says that it and other secret aircraft were behind more than half of all UFO reports in the late 1950s and most of the 1960s.'],
  },
  b1b: {
    maker: 'Rockwell', country: 'United States', role: 'Supersonic bomber', mark: 'B-1B Lancer', flew: 'December 1974', built: '104, with the prototypes', crew: '4',
    engine: '4 × General Electric F101, 30,780 lbf each with afterburner', kmh: 1335, mach: 1.25, span: 41.8, wiki: 'Rockwell_B-1_Lancer',
    story: [
      'The first B-1 was meant to fly at twice the speed of sound. President Carter stopped it in 1977, partly because it cost so much. In 1981 it came back, changed: slower up high, but faster close to the ground, where radar has trouble seeing it.',
      'The wings swing forward for take-off and back for speed. It was built to carry nuclear weapons, but gave them up in the 1990s and first went to war in 1998, over Iraq, with ordinary bombs. About 45 are still flying.',
    ],
    facts: ['Its crews call it the Bone. A newspaper seems to have written B-ONE and left out the hyphen.', 'The two small fins by the nose move by themselves, to smooth out the bumps down low.', 'It holds 61 world records for speed, load and distance.'],
  },
  ju88: {
    maker: 'Junkers', country: 'Germany', role: 'Bomber, dive-bomber and night fighter', mark: 'Ju 88A-4', flew: 'December 1936', built: 'More than 15,000', crew: '4',
    engine: '2 × Junkers Jumo 211J, 1,340 hp each', kmh: 470, span: 20.0, wiki: 'Junkers_Ju_88',
    story: [
      'It was meant to be a bomber so fast that fighters could not catch it. Then the air ministry decided that it should dive-bomb too. That made it stronger, and heavier. Steep dives still strained the airframe, and in 1943 they were given up.',
      'It turned out to be good at almost everything. It fought from the first weeks of the war to the last as a bomber, torpedo carrier, scout and heavy fighter. As a night fighter with radar it hunted British bombers in the dark.',
    ],
    facts: ['Only one bomber was built in greater numbers: the B-24 Liberator.', 'In May 1943 a crew who had changed sides flew a night fighter to Scotland, with its secret radar on board. It is now in the RAF Museum.', 'Near the end of the war some were packed with explosives and steered to the target by a fighter riding on top.'],
  },
  wildcat: {
    maker: 'Grumman', country: 'United States', role: 'Carrier fighter', mark: 'F4F-3 Wildcat', flew: 'September 1937', built: 'Nearly 7,900', crew: '1',
    engine: 'Pratt & Whitney R-1830 Twin Wasp, 1,200 hp', kmh: 533, span: 11.58, wiki: 'Grumman_F4F_Wildcat',
    story: [
      'When Japan attacked Pearl Harbor, this was the best fighter the US Navy had. The Zero was faster, climbed better and turned tighter. But the Wildcat was hard to shoot down, and its pilots learned to work in pairs that guarded each other.',
      'That trick was the Thach Weave, named after the pilot who invented it, John Thach. He used it at the Battle of Midway in 1942. Over the whole war, Wildcat pilots claimed almost seven victories for each Wildcat lost in a dogfight.',
    ],
    facts: ['The pilot wound the wheels up and down by hand, with a crank.', 'It started on paper as a biplane.', 'The British called it the Martlet. On Christmas Day 1940 one shot down a Ju 88, the first victory for an American-built fighter in British service.', 'In February 1942 Edward O\'Hare shot down several bombers in minutes to save the carrier Lexington, and became the Navy\'s first ace in a day.'],
  },
  tiffy: {
    maker: 'Hawker', country: 'United Kingdom', role: 'Fighter-bomber', mark: 'Typhoon Mk IB', flew: 'February 1940', built: '3,317', crew: '1',
    engine: 'Napier Sabre IIA, 2,180 hp', kmh: 679, span: 12.67, wiki: 'Hawker_Typhoon',
    story: [
      'It was planned as a high-altitude fighter to follow the Hurricane, and began badly. Exhaust fumes leaked into the cockpit, and tails broke off in flight. But low down it was the only RAF fighter that could catch the new Fw 190.',
      'Then it got rockets, and found its real work. In the summer of 1944 Typhoons attacked German tanks and lorries in Normandy ahead of the Allied armies. The rockets hit less often than people thought, but crews were so afraid of them that many left their tanks.',
    ],
    facts: ['Pilots breathed oxygen from start-up to shut-down, because the fumes were never completely cured.', 'Its engine has 24 cylinders, laid out like a letter H.', 'It wore black and white stripes long before D-Day, because Allied gunners kept taking it for an Fw 190.', 'Only one complete Typhoon is left.'],
  },
  a4: {
    maker: 'Douglas', country: 'United States', role: 'Carrier attack jet', mark: 'A-4E Skyhawk', flew: 'June 1954', built: '2,960', crew: '1',
    engine: 'Pratt & Whitney J52 turbojet, 8,500 lbf', kmh: 1083, span: 8.38, wiki: 'Douglas_A-4_Skyhawk',
    story: [
      'The US Navy asked for an attack jet and set a limit on its weight. Ed Heinemann designed one that weighed half as much. It was simple, cheap and tough, and could still carry as heavy a bomb load as a B-17 of the Second World War.',
      'It flew from carriers all through the war in Vietnam, where 362 were lost. Israel, Argentina and other countries flew it too. In 1982 Argentine Skyhawks sank British ships in the Falklands War, and 22 of the Skyhawks were lost.',
    ],
    facts: ['The wings are so short that they never needed to fold.', 'Its nicknames were Scooter, Tinker Toy Bomber and Heinemann\'s Hot-Rod.', 'It led the way in "buddy" refuelling: one Skyhawk carries a hose and fills up another.', 'The Blue Angels flew it from the 1970s to 1986, and at TOPGUN it played the part of the MiG-17.'],
  },
  eelightning: {
    maker: 'English Electric', country: 'United Kingdom', role: 'Interceptor', mark: 'Lightning F.6', flew: 'August 1954', built: '337, with the prototypes', crew: '1',
    engine: '2 × Rolls-Royce Avon 301R, 16,360 lbf each with afterburner', kmh: 2414, mach: 2.27, span: 10.62, wiki: 'English_Electric_Lightning',
    story: [
      'Britain needed something that could reach Soviet bombers before they reached its airfields. The answer had two engines, one above the other, so that it was thin from the front, and wings swept back by 60 degrees. Pilots said it was like being saddled to a skyrocket.',
      'It guarded Britain from 1960 to 1988. The price of all that speed was fuel: it could not stay up for long. Later ones carried more in a bulge under the belly, and in tanks on top of the wings.',
    ],
    facts: ['In 1958 it was the first British aircraft to reach twice the speed of sound.', 'It could climb to 11 kilometres in less than three minutes.', 'In a trial in 1985 one overtook Concorde from behind.', 'In 1966 an engineer who was not a pilot took off in one by accident, while testing it on the ground, and got it down again.'],
  },
  mig25: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Interceptor and spyplane', mark: 'MiG-25P', flew: 'March 1964', built: '1,186', crew: '1',
    engine: '2 × Tumansky R-15B-300, 22,500 lbf each with afterburner', kmh: 3000, mach: 2.83, span: 14.01, wiki: 'Mikoyan-Gurevich_MiG-25',
    story: [
      'The United States was planning bombers and spyplanes that flew at three times the speed of sound. The Soviet Union built this to catch them. Most of it is steel, because aluminium would go soft in the heat, and titanium was too hard to weld.',
      'The West knew little about it until 6 September 1976, when Viktor Belenko landed his in Japan and changed sides. Experts took it to pieces. They found a heavy machine, with old-fashioned vacuum tubes in its radar, made to go fast in a straight line.',
    ],
    facts: ['Pilots had to stay below Mach 2.83. Once one was tracked at Mach 3.2, and it ruined the engines.', 'In 1977 one zoomed up to more than 37 kilometres, still the record for a jet.', 'Its radar was enormously powerful: about 600 kilowatts.', 'In 2003 several were found in Iraq, buried in the sand.', 'The number 31 on this one is from the aircraft that Belenko flew.'],
  },
  tu95: {
    maker: 'Tupolev', country: 'Soviet Union', role: 'Long-range bomber', mark: 'Tu-95MS', flew: 'November 1952', built: 'More than 500', crew: '7',
    engine: '4 × Kuznetsov NK-12 turboprops, about 15,000 hp each', kmh: 925, span: 50.1, wiki: 'Tupolev_Tu-95',
    story: [
      'The Soviet Union wanted a bomber that could reach America. Jet engines of the time were too thirsty, so it was given turboprops, with swept wings like a jet\'s. Each engine turns two propellers in opposite directions.',
      'For decades these aircraft, called Bear by NATO, flew long patrols over the oceans, and Western fighters came up to meet them. They were first used in a war in 2015, in Syria. Since 2022 Russia has fired cruise missiles from them at Ukraine.',
    ],
    facts: ['It is one of the loudest aircraft there is, because the tips of the propellers go faster than sound.', 'In 1961 a specially changed one dropped the most powerful bomb ever exploded, the Tsar Bomba.', 'In 2010 two of them stayed in the air for more than 43 hours.', 'An airliner, the Tu-114, was made from it.'],
  },
  rafale: {
    maker: 'Dassault', country: 'France', role: 'Fighter for every job', mark: 'Rafale C', flew: 'July 1986', built: 'More than 300', crew: '1',
    engine: '2 × Snecma M88 turbofans, 16,860 lbf each with afterburner', kmh: 1912, mach: 1.8, span: 10.9, wiki: 'Dassault_Rafale',
    story: [
      'In the 1980s five countries tried to design a fighter together. France wanted one that could fly from its aircraft carrier too, and went its own way in 1985. The others built the Eurofighter Typhoon. Almost everything in the Rafale is French.',
      'It took over from a whole row of older types. It can fight other aircraft, bomb and scout, and Dassault says it can do several of those in one flight. It has been in action over Afghanistan, Libya, Mali, Iraq and Syria.',
    ],
    facts: ['The name means a gust of wind, or a burst of fire.', 'The pilot can give it some orders by voice.', 'The one for ships has a longer nose leg and a hook to catch the deck wires. Its wings do not fold.', 'Countries from Egypt to India and Greece have bought it.'],
  },
  tigermoth: {
    maker: 'De Havilland', country: 'United Kingdom', role: 'Training biplane', mark: 'DH.82A Tiger Moth', flew: 'October 1931', built: '8,868', crew: '2',
    engine: 'De Havilland Gipsy Major, 130 hp', kmh: 175, span: 8.94, wiki: 'De_Havilland_Tiger_Moth',
    story: [
      'Thousands of pilots from Britain, Canada, Australia and other countries made their first flights in one of these before they went on to faster aircraft. People say it is easy to fly, but difficult to fly well, which is just what a teacher wants.',
      'After the war many were sold to civilians. They towed gliders and pulled banners, and in New Zealand they spread fertiliser from a hopper in the front seat. Many still fly, and some take visitors up for a ride.',
    ],
    facts: ['The wings are swept back because the upper one was moved forward, to let the person in front climb out with a parachute.', 'A pilotless one, the Queen Bee, was a target for gunners. That is probably why we call such aircraft drones.', 'In 1940 one was tried with a blade like a scythe, to cut the parachutes of invaders.', 'Three of them played German aircraft in the film Lawrence of Arabia.'],
  },
  b777: {
    maker: 'Boeing', country: 'United States', role: 'Long-range airliner', mark: '777-300ER', flew: 'June 1994', built: 'About 1,800', crew: '2, plus about 365 passengers',
    engine: '2 × General Electric GE90-115B turbofans, 115,300 lbf each', kmh: 892, pace: 'Cruising speed', mach: 0.84, span: 64.8, wiki: 'Boeing_777',
    story: [
      'Boeing asked eight airlines to help to design it, which was new at the time. It was also the first airliner drawn entirely on computers. The parts were put together on the screen first, to see if they fitted.',
      'It started work in June 1995, between London and Washington. With only two engines it could do the work of a 747 for less money, and airlines sent it on the longest routes. In 2018 it passed the 747 as the wide-bodied airliner built in the greatest numbers.',
    ],
    facts: ['The engine casings are more than four metres across.', 'In 2005 one flew from Hong Kong to London the long way round, 21,600 kilometres without landing.', 'Each main leg has six wheels.', 'The tail ends in a flat blade, not a point.'],
  },
  aerostar: {
    maker: 'Ted Smith, later Piper', country: 'United States', role: 'Fast private and business twin', mark: 'PA-60-700P', flew: 'November 1966', built: '1,010, of all kinds', crew: '1, plus 5 passengers',
    engine: '2 × Lycoming TIO-540-U2A, turbocharged, 350 hp each', kmh: 492, span: 11.18, wiki: 'Piper_Aerostar',
    story: [
      'Ted Smith had already designed the Aero Commander twins. In 1963 he started his own company to build something faster. He kept the wing small and stiff, put it through the middle of the body, and smoothed every detail.',
      'It became the fastest piston-engined twin of its kind. The company changed hands several times, and Piper bought it in 1978, two years after Smith died. The last one was built in Florida in 1984.',
    ],
    facts: ['There is one door, beside the pilot. The passengers climb in over the pilot\'s folded seat.', 'The small wing gives a smooth ride in rough air. It also needs a long runway and a careful pilot.', 'Smith dreamed of a jet version. In 2010 the firm that looks after the Aerostar flew one.', 'The 700P was the most powerful one that Piper sold. Only 26 were made.'],
  },
  yak3: {
    maker: 'Yakovlev', country: 'Soviet Union', role: 'Fighter', mark: 'Yak-3', flew: 'February 1943', built: '4,848', crew: '1',
    engine: 'Klimov VK-105PF2, 1,290 hp', kmh: 646, span: 9.2, wiki: 'Yakovlev_Yak-3',
    story: [
      'Yakovlev took the older Yak-1 and made it smaller, lighter and cleaner. The result was one of the smallest and lightest fighters of the war. Low down, where most of the fighting on the Eastern Front took place, very little could stay with it.',
      'It reached the front in the summer of 1944. German pilots were told to avoid fights below 5,000 metres with Yaks that had no oil cooler under the nose, which is how this one could be recognised.',
    ],
    facts: ['The Normandie-Niemen regiment, French pilots who fought beside the Soviets, scored their last 99 victories in it.', 'Its ace Marcel Albert thought it better than the P-51D and the Spitfire.', 'Part of the skin was plywood, and it could come unstuck in a very fast dive.', 'New ones were built after 1991, with American engines.'],
  },
  beaufighter: {
    maker: 'Bristol', country: 'United Kingdom', role: 'Night fighter and strike aircraft', mark: 'TF Mk.X', flew: 'July 1939', built: '5,928', crew: '2',
    engine: '2 × Bristol Hercules, 1,600 hp each', kmh: 515, span: 17.63, wiki: 'Bristol_Beaufighter',
    story: [
      'Bristol needed a heavy fighter quickly, so it took the wings and tail of its Beaufort torpedo bomber and gave them a new, thin body. There was room for radar as well as guns. In November 1940 a Beaufighter shot down a bomber that it had found by radar, the first for the type.',
      'Later ones hunted ships with rockets and torpedoes. In the Battle of the Bismarck Sea in 1943, Australian Beaufighters flew in at mast height to silence the guns of a Japanese convoy, so that the bombers could follow.',
    ],
    facts: ['With four cannon and six machine guns it was called the most heavily armed fighter in the world.', 'In 1942 one flew to Paris in daylight and dropped a French flag on the Arc de Triomphe.', 'The story that the Japanese called it "whispering death" comes from a British journalist. No Japanese source agrees.', 'The last ones towed targets for the RAF until 1960.'],
  },
  hunter: {
    maker: 'Hawker', country: 'United Kingdom', role: 'Fighter and ground attack', mark: 'F.6', flew: 'July 1951', built: '1,972', crew: '1',
    engine: 'Rolls-Royce Avon 207 jet, 10,145 lbf', kmh: 1003, mach: 0.94, span: 10.26, wiki: 'Hawker_Hunter',
    story: [
      'Sydney Camm, who had designed the Hurricane, drew this one too. In September 1953 Neville Duke flew the first prototype, with a stronger engine, at 1,171 km/h, a world record. A Supermarine Swift beat it less than three weeks later.',
      'It was easy to fly and strongly made. When faster fighters replaced it, it went on for years as a ground attack aircraft and a trainer. Twenty-one air forces outside Britain flew it, and Lebanon still did in 2014.',
    ],
    facts: ['This is the black of the RAF team the Black Arrows, who once looped 22 Hunters together.', 'All four cannon came out in one pack with their ammunition, and a full one went in.', 'The two bulges under the nose catch the empty links from the guns. Pilots named them Sabrinas, after an actress.', 'In 1971 a few Indian Hunters stopped a column of tanks in the desert at Longewala.'],
  },
  mig17: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Fighter', mark: 'MiG-17F', flew: 'January 1950', built: '10,649, with those made under licence', crew: '1',
    engine: 'Klimov VK-1F jet, 7,600 lbf with afterburner', kmh: 1100, span: 9.63, wiki: 'Mikoyan-Gurevich_MiG-17',
    story: [
      'The MiG-15 was hard to control close to the speed of sound. This is the cure: thinner wings, swept back further, on a longer body. It came too late for the war in Korea.',
      'Over Vietnam it met jets that were twice as fast. In April 1965 MiG-17s shot down two F-105s, which shocked the Americans. It could turn inside all of them, and it had guns when many of them had only missiles. The Americans changed their training because of it.',
    ],
    facts: ['It has one 37 mm cannon and two of 23 mm, with enough shells for about five seconds.', 'Some North Vietnamese pilots preferred it to the newer MiG-21.', 'Nguyen Van Bay won seven victories in one.', 'NATO called it Fresco.'],
  },
  f105: {
    maker: 'Republic', country: 'United States', role: 'Fighter-bomber', mark: 'F-105D', flew: 'October 1955', built: '833', crew: '1',
    engine: 'Pratt & Whitney J75 jet, 26,500 lbf with afterburner and water injection', kmh: 2241, mach: 2.1, span: 10.65, wiki: 'Republic_F-105_Thunderchief',
    story: [
      'It was designed to carry one atomic bomb a long way, low and very fast. It is the largest combat aircraft ever made with one seat and one engine. Then came Vietnam, and it was sent with ordinary bombs, sometimes a heavier load than a B-17 took.',
      'In the first years it did most of the bombing of the North, more than 20,000 flights. The price was terrible: 382 were lost, nearly half of all that were built. It had to be taken off that work, and the F-4 took over.',
    ],
    facts: ['Everybody called it the Thud.', 'Two-seat ones, the Wild Weasels, went in first and hunted the missile sites. Two of their pilots won the Medal of Honor.', 'It has a bomb bay in the body, which usually held a fuel tank.', 'It shot down 27 MiGs and shared another.'],
  },
  f111: {
    maker: 'General Dynamics', country: 'United States', role: 'Low-level strike aircraft', mark: 'F-111F', flew: 'December 1964', built: '563', crew: '2, side by side',
    engine: '2 × Pratt & Whitney TF30 turbofans, 25,100 lbf each with afterburner', kmh: 2656, mach: 2.5, span: 19.2, wiki: 'General_Dynamics_F-111_Aardvark',
    story: [
      'It was the first aircraft built in numbers with wings that swing: straight for take-off, swept back for speed. Its radar could follow the hills by itself, 60 metres above the ground, at night or in cloud. The US Navy was to have one too, but that version was cancelled.',
      'In April 1986 F-111s flew from England to Libya and back, 13 hours, the longest mission that fighters had ever made. In the Gulf War of 1991 they were credited with more than 1,500 tanks and other armoured vehicles, mostly hit one at a time with laser-guided bombs.',
    ],
    facts: ['There are no ejection seats. The whole cockpit comes off and goes down by parachute.', 'The name comes from its long nose, and its habit of feeding near the ground.', 'Australia called it the Pig, and flew it until 2010.', 'At air shows the Australians let out fuel and lit it, for a flame longer than the aircraft.'],
  },
  tornado: {
    maker: 'Panavia', country: 'United Kingdom, West Germany and Italy', role: 'Low-level strike aircraft', mark: 'GR1', flew: 'August 1974', built: '990', crew: '2',
    engine: '2 × Turbo-Union RB199 turbofans, 17,270 lbf each with afterburner', kmh: 2400, mach: 2.2, span: 13.91, wiki: 'Panavia_Tornado',
    story: [
      'Three countries needed the same thing: an aircraft that could go in under the radar, in the dark and in bad weather, and hit an airfield. None of them could pay for it alone. They built it together, with wings that swing.',
      'In the Gulf War of 1991 the RAF painted theirs pink for the desert. They flew very low over Iraqi airfields in the first nights, and six were lost in the war. The RAF flew its last ones in 2019. Germany kept some longer.',
    ],
    facts: ['The two long boxes underneath are the JP233, which scattered small bombs and mines along a runway.', 'When the wings swing, the pylons turn, so that everything on them still points forward.', 'It can throw its engines into reverse to stop quickly after landing.', 'Outside the three countries, only Saudi Arabia bought it.'],
  },
  c17: {
    maker: 'McDonnell Douglas, later Boeing', country: 'United States', role: 'Heavy transport', mark: 'C-17A', flew: 'September 1991', built: '279', crew: '3',
    engine: '4 × Pratt & Whitney F117 turbofans, 40,440 lbf each', kmh: 833, pace: 'Cruising speed', span: 51.75, wiki: 'Boeing_C-17_Globemaster_III',
    story: [
      'Big transports need big airports, and the small ones that can land anywhere cannot carry much. The C-17 does both. It can take a 60-ton tank, or 77 tons of anything, and land on a runway little more than a kilometre long.',
      'It has carried soldiers, aid, field hospitals and presidents\' cars. On 15 August 2021 one left Kabul with 823 people on board, most of them sitting on the floor. The last one was built in 2015.',
    ],
    facts: ['It can back up by itself, with its engines in reverse.', 'Crews call it the Moose, from the sound its vents make when it is being refuelled.', 'In 1998 one flew Keiko, the orca from the film Free Willy, to Iceland.', 'It flies to Antarctica and lands there on ice.'],
  },
  b727: {
    maker: 'Boeing', country: 'United States', role: 'Short and medium-range airliner', mark: '727-200', flew: 'February 1963', built: '1,832', crew: '3, plus about 134 passengers',
    engine: '3 × Pratt & Whitney JT8D turbofans, 14,000 lbf each', kmh: 960, pace: 'Cruising speed', span: 32.92, wiki: 'Boeing_727',
    story: [
      'It was made to bring jets to smaller airports with shorter runways. The engines are at the back, so the wings are free for large flaps. The middle one sits in the tail and breathes through a duct shaped like an S.',
      'For years more of these were built than of any other jet airliner, until the 737 passed it in the 1990s. It is the only airliner with three engines that Boeing ever built. The last airline flight with passengers was in Iran, in January 2019.',
    ],
    facts: ['It has its own stairs, under the tail.', 'In 1971 a hijacker known as D. B. Cooper jumped from those stairs with a parachute and the ransom, and was never found. After that a small vane kept them shut in flight.', 'On its first take-off the middle engine coughed: the air did not like the bend in the duct.', 'The first one ever built is in a museum in Seattle.'],
  },
  dc10: {
    maker: 'McDonnell Douglas', country: 'United States', role: 'Long-range airliner', mark: 'DC-10-30', flew: 'August 1970', built: '446, with 60 tankers', crew: '3, plus about 270 passengers',
    engine: '3 × General Electric CF6-50C turbofans, 51,000 lbf each', kmh: 871, pace: 'Cruising speed', mach: 0.82, span: 50.39, wiki: 'McDonnell_Douglas_DC-10',
    story: [
      'It started work with American Airlines in August 1971. It was wide enough for two aisles, and meant for routes that could not fill a 747. The third engine is in the tail, and the air goes straight through.',
      'It had a bad start. A cargo door that could look shut when it was not brought one down near Paris in 1974, and 346 people died. After another crash, in Chicago in 1979, the whole type was grounded for a time. The faults were put right, and over its whole life its record was about as good as that of others of its age.',
    ],
    facts: ['In 1989 one lost all its controls. The crew steered it to Sioux City with the engines alone, and 184 people lived.', 'The US Air Force bought 60 as flying tankers, the KC-10.', 'One was an eye hospital that flew from country to country.', 'Others dropped water on forest fires.'],
  },
  taube: {
    maker: 'Etrich, then Rumpler and others', country: 'Austria-Hungary and Germany', role: 'Scout and trainer', mark: 'Rumpler Taube', flew: '1910', built: 'Many, by 14 companies', crew: '2',
    engine: 'Mercedes, 100 hp', kmh: 100, span: 14.3, wiki: 'Etrich_Taube',
    story: [
      'Taube means dove, but Igo Etrich copied the wings from a seed. The seed of a tropical climbing plant glides a long way from its parent, and he wanted an aircraft just as steady. It had no ailerons: the pilot pulled wires that bent the wing tips.',
      'On 1 November 1911 an Italian pilot, Giulio Gavotti, dropped a bomb by hand from his Taube over Ain Zara in Libya. It was the first bomb ever dropped from an aeroplane. In 1914 Taubes scouted for the German army, but they turned slowly and were soon only good for training.',
    ],
    facts: ['Its thin wings let the light through: above 400 metres it was hard to see from the ground.', 'Late in 1914 Taubes dropped small bombs and leaflets on Paris.', 'Gunther Plüschow flew one alone from the German port of Tsingtao in China, while it was under siege.', 'There was no licence fee to pay, so 14 companies made their own versions.'],
  },
  deperdussin: {
    maker: 'Deperdussin', country: 'France', role: 'Racing aircraft', mark: '1913 racer', flew: '1912', built: 'A few', crew: '1',
    engine: 'Gnome rotary, 160 hp', kmh: 210, span: 6.65, wiki: 'Deperdussin_Monocoque',
    story: [
      'Other aircraft of 1912 were boxes of sticks and wire. Louis Béchereau made this one as a hollow shell of thin tulip wood, glued up in three layers. The shell was only about four millimetres thick, and strong enough to need almost nothing inside it.',
      'It won the Gordon Bennett Trophy in 1912 with Jules Védrines, and again in 1913 with Maurice Prévost. In the second race Prévost flew 200 kilometres in 59 minutes and 45 seconds.',
    ],
    facts: ['Monocoque means “single shell”. Most aircraft are still built that way.', 'The great round cap over the propeller hub was there to cut the drag.', 'The company later became SPAD, which built the famous fighters of the war.', 'One is in the museum at Le Bourget, near Paris.'],
  },
  jenny: {
    maker: 'Curtiss', country: 'United States', role: 'Trainer, then barnstormer', mark: 'JN-4D', flew: '1915, as the first JN', built: '6,813 of all kinds', crew: '2',
    engine: 'Curtiss OX-5 V-8, 90 hp', kmh: 121, span: 13.3, wiki: 'Curtiss_JN_Jenny',
    story: [
      'JN became “Jenny”. During the First World War about 95 of every 100 American and Canadian pilots flew one in training. When the war was over the army sold them off very cheaply.',
      'So the barnstormers began. Pilots flew from field to field, sold rides, and put on shows with people walking on the wings. Charles Lindbergh bought his Jenny in 1923 for 500 dollars, four years before he flew to Paris.',
    ],
    facts: ['It was on the first American air mail stamp. One sheet of 100 was printed with the aircraft upside down, and one of those stamps sold for 977,500 dollars in 2007.', 'Some were turned into the first flying ambulances.', 'Most of them never carried a gun.'],
  },
  fury: {
    maker: 'Hawker', country: 'United Kingdom', role: 'Fighter', mark: 'Fury I', flew: 'March 1931', built: '275', crew: '1',
    engine: 'Rolls-Royce Kestrel V-12, 525 hp', kmh: 333, span: 9.14, wiki: 'Hawker_Fury',
    story: [
      'The Fury was the first fighter in the Royal Air Force to pass 200 miles an hour in level flight. The secret was its engine: a slim V-12 in a pointed metal nose, instead of a wide round one. It climbed fast, and pilots loved it.',
      'The first squadron to get it was No. 43, in May 1931. They painted black and white checks on theirs. Its designer, Sydney Camm, then drew a Fury with one wing. That drawing grew into the Hurricane.',
    ],
    facts: ['It could reach 10,000 feet in four minutes and 25 seconds.', 'On 6 April 1941 Yugoslav Furies took off against German Bf 109s. Ten were lost.', 'The Air Ministry wanted names that sounded fierce, so it became the Fury. It had been called the Hornet.'],
  },
  staggerwing: {
    maker: 'Beechcraft', country: 'United States', role: 'Fast private transport', mark: 'D17S', flew: 'November 1932', built: '785', crew: '1, plus up to 4 passengers',
    engine: 'Pratt & Whitney Wasp Junior, 450 hp', kmh: 341, span: 9.75, wiki: 'Beechcraft_Model_17_Staggerwing',
    story: [
      'Walter Beech started his company in 1932, in the worst of the Great Depression, and its first aircraft was a luxury one, with leather seats. In most biplanes the upper wing is in front. Here the lower wing is in front, so the pilot could see out better.',
      'It was fast, and most had wheels that folded away. In 1936 Louise Thaden and Blanche Noyes won the Bendix race across America in one, against men in special racers.',
    ],
    facts: ['It was the first aircraft Beechcraft ever made.', 'Jackie Cochran flew one higher than 9,000 metres.', 'In the war it carried officers and messages for the Allies.'],
  },
  stearman: {
    maker: 'Stearman, part of Boeing', country: 'United States', role: 'Trainer', mark: 'PT-17 Kaydet', flew: '1934', built: '10,626', crew: '2',
    engine: 'Continental R-670 radial, 220 hp', kmh: 200, span: 9.8, wiki: 'Boeing-Stearman_Model_75',
    story: [
      'It was old-fashioned when it was new: two wings, two open seats and wheels that stayed down. But it was very strong, and it forgave mistakes. A great many American pilots of the Second World War learned to fly in one.',
      'After the war thousands were sold off. Many had a tank put in the front seat and became crop dusters. Others went to air shows, with somebody standing on the upper wing. They still do.',
    ],
    facts: ['The army called it the Kaydet. Nearly everybody else calls it the Stearman.', 'It was built to take twelve times its own weight.', 'The blue and yellow made learners easy to see.'],
  },
  texan: {
    maker: 'North American', country: 'United States', role: 'Advanced trainer', mark: 'SNJ-5 / T-6D', flew: 'April 1935, as the NA-16', built: '15,495', crew: '2',
    engine: 'Pratt & Whitney Wasp radial, 600 hp', kmh: 335, span: 12.8, wiki: 'North_American_T-6_Texan',
    story: [
      'A pilot went to the Texan after the simple biplanes and before the fighters. It had wheels that folded and a big engine. The Army called it the Texan, the Navy the SNJ, and the British and Canadians the Harvard.',
      'It also went to war. In Korea they were called Mosquitos: they flew low, found targets, and marked them with smoke rockets for the jets.',
    ],
    facts: ['The harsh rasp comes from the tips of its propeller, which come close to the speed of sound.', 'In films it often plays the Japanese Zero.', 'You can still see plenty of them at air shows.'],
  },
  storch: {
    maker: 'Fieseler', country: 'Germany', role: 'Scout and liaison', mark: 'Fi 156 C', flew: 'May 1936', built: 'About 2,900', crew: '2',
    engine: 'Argus As 10 inverted V-8, 240 hp', kmh: 175, span: 14.25, wiki: 'Fieseler_Fi_156_Storch',
    story: [
      'Storch means stork: look at the legs. A slat along the whole front of the wing and big flaps behind let it fly at 50 km/h, so it could use a field, a road or a clearing.',
      'In September 1943 one landed in 30 metres on a mountain at Gran Sasso in Italy, to fetch the fallen dictator Mussolini. With three people on board it was overloaded, and it only just got off again. In April 1945 the test pilot Hanna Reitsch flew into Berlin with one, when the city was nearly lost.',
    ],
    facts: ['The last aircraft the Allies shot down on the Western Front was a Storch. An American Piper Cub forced down another.', 'Field Marshal Montgomery flew around in a captured one.', 'France and Czechoslovakia built it too.'],
  },
  meteor: {
    maker: 'Gloster', country: 'United Kingdom', role: 'Jet fighter', mark: 'Meteor F.3', flew: 'March 1943', built: '3,947 of all kinds', crew: '1',
    engine: '2 × Rolls-Royce Derwent turbojets', kmh: 793, span: 13.1, wiki: 'Gloster_Meteor',
    story: [
      'The Meteor was the first British jet fighter, and the only jet the Allies used in combat in the Second World War. It joined No. 616 Squadron in July 1944.',
      'Its first job was to chase the flying bombs aimed at London, and it brought down 14 of them. It never met the German jet, the Me 262. After the war Meteors set speed records, and served all over the world.',
    ],
    facts: ['In November 1945 one set the first official speed record by a jet: 606 mph, or 975 km/h.', 'One flew with propellers in September 1945. It was the first turboprop aircraft in the world.', 'Another had a pilot lying on his stomach, to see if he could stand tighter turns.', 'A British company kept two of them flying to test ejection seats, long after the rest had gone.'],
  },
  pitts: {
    maker: 'Curtis Pitts', country: 'United States', role: 'Aerobatic aircraft', mark: 'S-1S', flew: 'September 1944', built: 'Many, a lot of them at home', crew: '1',
    engine: 'Lycoming flat-four, 180 hp', kmh: 251, span: 5.3, wiki: 'Pitts_Special',
    story: [
      'Curtis Pitts wanted something small, light and strong that would do whatever the pilot asked. The first flew in 1944. Betty Skelton bought the second, called it “Little Stinker”, and became famous with it.',
      'From 1962 Pitts sold proper plans, so people could build one in a garage. In 1972 the American team won the world aerobatic championships with nothing else.',
    ],
    facts: ['Several of the early ones had a skunk painted on them, and were called Stinkers.', 'In 2016 a Pitts turned 98 times in one upside-down flat spin, a world record.', 'The stripes help the judges see which way up it is.'],
  },
  vimy: {
    maker: 'Vickers', country: 'United Kingdom', role: 'Bomber turned record breaker', mark: 'Vimy Transatlantic', flew: 'November 1917', built: 'One like this, from a bomber built in numbers', crew: '2 on this flight',
    engine: '2 × Rolls-Royce Eagle VIII, 360 hp each', kmh: 161, span: 20.75, wiki: 'Vickers_Vimy',
    story: [
      'The Vimy was made to bomb Germany, but the war ended first. A newspaper had offered 10,000 pounds for the first flight across the Atlantic without a stop. In 1919 John Alcock and Arthur Brown took a Vimy, put petrol tanks where the bombs had been, and left Newfoundland on 14 June.',
      'They sat in an open cockpit in fog, cloud and ice, and the electric generator failed. After 15 hours and 57 minutes they saw Ireland and landed on a nice green field. It was a bog, and the Vimy tipped on its nose. Nobody was hurt.',
    ],
    facts: ['They carried nearly 200 letters: the first air mail across the Atlantic.', 'It was the thirteenth Vimy built. Alcock said 13 was his lucky number.', 'Winston Churchill handed them the prize, and both were knighted.', 'It was eight years before Lindbergh, who was the first to do it alone.'],
  },
  southerncross: {
    maker: 'Fokker', country: 'Netherlands, flown from Australia', role: 'Long-distance record breaker', mark: 'F.VIIb/3m', flew: 'November 1924, as the F.VII', built: 'One Southern Cross', crew: '4',
    engine: '3 × Wright Whirlwind radials', kmh: 210, span: 21.71, wiki: 'Southern_Cross_(aircraft)',
    story: [
      'This Fokker first went to the Arctic, crashed in Alaska, and was sold. Charles Kingsford Smith and Charles Ulm left California in it on 31 May 1928, with two Americans, Harry Lyon and James Warner.',
      'They stopped in Hawaii, then flew 5,077 kilometres to Fiji in 34 and a half hours, through a great lightning storm. On 9 June they landed in Brisbane, where 25,000 people were waiting. Nobody had flown across the Pacific from America to Australia before.',
    ],
    facts: ['Later that year it made the first flight without a stop from Australia to New Zealand.', 'A little windmill in the airflow made the electricity for its radio.', 'It is kept today at Brisbane Airport.'],
  },
  dh88: {
    maker: 'De Havilland', country: 'United Kingdom', role: 'Long-distance racer', mark: 'G-ACSS Grosvenor House', flew: 'September 1934', built: '5', crew: '2',
    engine: '2 × de Havilland Gipsy Six R', kmh: 381, span: 13.41, wiki: 'De_Havilland_DH.88_Comet',
    story: [
      'In 1934 there was a race from England to Melbourne, half way round the world. De Havilland offered to build a special racer for 5,000 pounds, about half of what it cost. Three were ordered. The first one flew only six weeks before the start.',
      'Charles Scott and Tom Campbell Black won in this red one, in less than 71 hours. American airliners in the same race were not far behind, and that made people think.',
    ],
    facts: ['Jim Mollison and Amy Johnson flew a black one in the race, called Black Magic.', 'Later this same aircraft flew to New Zealand and back in under 11 days.', 'The de Havilland Comet jet airliner, also in this hangar, took its name.', 'The Shuttleworth Collection in England restored it, and it flew again in 1987.'],
  },
  mc72: {
    maker: 'Macchi', country: 'Italy', role: 'Racing seaplane', mark: 'M.C.72', flew: 'July 1931', built: '5', crew: '1',
    engine: 'Fiat AS.6 V-24', kmh: 709, span: 9.48, wiki: 'Macchi_M.C.72',
    story: [
      'It was built for the Schneider Trophy race of 1931, but the engine was not ready, and Britain won for good. Italy went on anyway. The engine was really two, one behind the other. Each turned its own propeller, one to the left and one to the right.',
      'Two test pilots died in it. Then the engine was put right. On 23 October 1934 Francesco Agello flew it at 709 km/h. No aircraft of any kind was faster for five years, and no seaplane with a piston engine has beaten it since.',
    ],
    facts: ['It was faster on its floats than any land aircraft of its time.', 'The brass-coloured skin on the wings is a radiator: hot water ran just under it.', 'After the record it never flew again.', 'It is in the Italian Air Force museum near Rome.'],
  },
  h1: {
    maker: 'Hughes Aircraft', country: 'United States', role: 'Racing aircraft', mark: 'H-1', flew: 'August 1935', built: '1', crew: '1',
    engine: 'Pratt & Whitney Twin Wasp Junior radial, about 1,000 hp', kmh: 566, span: 9.67, wiki: 'Hughes_H-1_Racer',
    story: [
      'Howard Hughes was rich, made films, and wanted the fastest aircraft in the world. The rivets in its metal skin lay flat, so that the air slid past. In September 1935 he flew it at 352 miles an hour, a record for land aircraft.',
      'He stayed up too long, ran out of fuel, and landed in a field of beet. All he said was that it would go faster. In January 1937, with longer wings, he flew it from Los Angeles to New York in under seven and a half hours.',
    ],
    facts: ['It was the last aircraft built by a private person to set the world speed record.', 'Both the wheels and the tail skid folded away.', 'Hughes also built the giant Spruce Goose, which is in this hangar too.', 'It is in the Smithsonian museum.'],
  },
  skyrocket: {
    maker: 'Douglas', country: 'United States', role: 'Research aircraft', mark: 'D-558-2', flew: 'February 1948', built: '3', crew: '1',
    engine: 'Reaction Motors LR8 rocket, and at first a jet as well', kmh: 2078, mach: 2.005, span: 7.62, wiki: 'Douglas_D-558-2_Skyrocket',
    story: [
      'The US Navy wanted to know how swept wings behave near the speed of sound and past it. The Skyrocket began with a jet and a rocket. For the fastest flights it had only the rocket, and a bomber carried it up and let it go at about 30,000 feet.',
      'By 1953 it was nearly at Mach 2. The team chilled the fuel so that more would fit in, and waxed the skin to make it slippery. On 20 November Scott Crossfield took it to Mach 2.005. Nobody had flown at twice the speed of sound before.',
    ],
    facts: ['That was 27 days before the 50th birthday of powered flight.', 'In August 1953 Marion Carl took one above 25,000 metres.', 'The three of them made 313 flights.'],
  },
  albatross: {
    maker: 'Paul MacCready and team', country: 'United States', role: 'Human-powered aircraft', mark: 'Gossamer Albatross', flew: '1979', built: '2', crew: '1, pedalling',
    engine: 'One cyclist, about 300 watts', kmh: 29, span: 29.77, wiki: 'MacCready_Gossamer_Albatross',
    story: [
      'Its wings are as wide as a small airliner’s, and it weighs 32 kilograms. The frame is carbon tube and the skin is clear plastic film. The engine is the pilot, who pedals the propeller round like a bicycle.',
      'On 12 June 1979 Bryan Allen, an amateur cyclist, set off from the English coast near Folkestone. The wind grew, his radio failed, his water ran out and his legs cramped. He kept pedalling, 75 turns a minute, and landed in France after 2 hours and 49 minutes.',
    ],
    facts: ['It flew about a metre and a half above the waves.', 'It won a prize of 100,000 pounds.', 'The second Albatross flew inside a sports hall, the Astrodome in Houston.'],
  },
  voyager: {
    maker: 'Rutan Aircraft Factory', country: 'United States', role: 'Round-the-world record breaker', mark: 'Model 76', flew: 'June 1984', built: '1', crew: '2',
    engine: '2 × Continental piston engines, one in front and one behind', kmh: 196, span: 33.8, wiki: 'Rutan_Voyager',
    story: [
      'It began as a sketch on a paper napkin. Dick Rutan and Jeana Yeager wanted to fly round the world without landing or taking on fuel. It took five years to build, mostly by volunteers. The empty airframe weighed 426 kilograms. Ready to go, it weighed ten times as much, and most of that was fuel.',
      'On 14 December 1986 it rolled along more than four kilometres of runway before it would lift. The heavy wings sagged, and scraped their tips away. It flew on for nine days and landed where it had started.',
    ],
    facts: ['It flew 40,212 kilometres by the official count.', 'Only about 48 kilograms of fuel were left.', 'It hangs in the Smithsonian museum.'],
  },
  ss1: {
    maker: 'Scaled Composites', country: 'United States', role: 'Private spacecraft', mark: 'Model 316', flew: 'May 2003', built: '1', crew: '1, with room for 2 more',
    engine: 'Hybrid rocket: solid rubber and nitrous oxide', kmh: 3518, mach: 3.09, span: 8.2, wiki: 'SpaceShipOne',
    story: [
      'A carrier aircraft took it up and let it go. Then it lit its rocket and went almost straight up. On 21 June 2004 Mike Melvill passed 100 kilometres in it. It was the first time a private company had put a person into space.',
      'Coming back is the dangerous part. The answer was to fold the back of the wing and the tail upward, so that it fell like a shuttlecock, the right way round and slowly. Then the tail came down again, and it glided home. In October it won ten million dollars for going twice in two weeks.',
    ],
    facts: ['Its first supersonic flight was exactly 100 years after the Wright brothers’ first flight.', 'Paul Allen, one of the founders of Microsoft, paid for it: about 25 million dollars.', 'It is in the National Air and Space Museum in Washington.'],
  },
  shuttle: {
    maker: 'Rockwell', country: 'United States', role: 'Reusable spacecraft', mark: 'Discovery', flew: '1977 as a glider, April 1981 to space', built: '6, five of which went to space', crew: 'Up to 7, sometimes 8',
    engine: '3 × main rocket engines, all silent on the way home', kmh: 27870, pace: 'Speed in orbit', span: 23.79, wiki: 'Space_Shuttle_orbiter',
    story: [
      'It went up like a rocket, worked in orbit like a lorry, and came home like an aeroplane. From 1981 to 2011 the Shuttles flew 135 times. They launched the Hubble telescope and carried many of the pieces of the International Space Station.',
      'On the way down its engines gave no help at all. It was a glider, and a steep one: for every metre it came down it went only four and a half forward. The pilot had one try at the runway. Two crews never came home: Challenger in 1986 and Columbia in 2003.',
    ],
    facts: ['People on the ground heard two bangs as it came in: a double sonic boom.', 'Discovery flew 39 times, more than any other.', 'It rode from place to place on the back of a Boeing 747.', 'It is about as big as a small airliner, a DC-9.', 'The first one, Enterprise, never went to space. It tested the landing.'],
  },
  hawk: {
    maker: 'Hawker Siddeley, later BAE Systems', country: 'United Kingdom', role: 'Advanced trainer and display jet', mark: 'Hawk T.1', flew: 'August 1974', built: 'More than 1,000', crew: '2',
    engine: 'Rolls-Royce Turbomeca Adour turbofan', kmh: 1038, span: 9.39, wiki: 'BAE_Systems_Hawk',
    story: [
      'It is a school for fighter pilots. The student sits in front and the instructor behind, a little higher, so that both can see out. It is simple, tough and cheap to run, and air forces all over the world have bought it.',
      'Most people know it in bright red. The Red Arrows began in 1964 with an older jet, the Gnat, and changed to the Hawk in late 1979. Nine of them fly the diamond that made the team famous, trailing red, white and blue smoke.',
    ],
    facts: ['The Red Arrows have flown more than 4,800 displays in 57 countries.', 'The US Navy has its own version, the T-45 Goshawk, strong enough to land on carriers.', 'The first Red Arrows team had only seven aircraft.'],
  },
  f5: {
    maker: 'Northrop', country: 'United States', role: 'Light fighter', mark: 'F-5E Tiger II', flew: 'July 1959, as the N-156F', built: 'About 1,400 Tiger IIs', crew: '1',
    engine: '2 × General Electric J85-GE-21 turbojets with afterburner', kmh: 1733, mach: 1.63, span: 8.13, wiki: 'Northrop_F-5',
    story: [
      'Other fighters were getting bigger and dearer. Northrop went the other way, and built a small one that a small country could afford and look after. It broke the sound barrier on its very first flight. A sister with two seats, the T-38, taught American pilots to fly fast jets.',
      'It is about the size of a MiG-21 and flies much like one. So American pilots used it to play the enemy in practice fights, often painted in Soviet style. Many countries still fly it.',
    ],
    facts: ['The Tiger II won a competition for a fighter to sell to America’s friends.', 'Twelve early ones were tried out in Vietnam under the name Skoshi Tiger.', 'With the T-38, more than 3,800 of the family were built.'],
  },
  f100: {
    maker: 'North American', country: 'United States', role: 'Fighter-bomber', mark: 'F-100D', flew: 'May 1953', built: '2,294', crew: '1',
    engine: 'Pratt & Whitney J57 turbojet with afterburner', kmh: 1487, mach: 1.4, span: 11.81, wiki: 'North_American_F-100_Super_Sabre',
    story: [
      'It was the first American fighter that could pass the speed of sound flying level, without a dive to help it. The first one flew seven months ahead of schedule. Pilots called it the Hun, short for hundred.',
      'The early ones could swing out of control, and some good pilots died before the cure was found: a bigger fin and longer wings. In Vietnam it escorted bombers at first. Later it did much of the work of helping soldiers on the ground.',
    ],
    facts: ['It was the first Wild Weasel, an aircraft sent to hunt missile sites.', 'The Thunderbirds display team flew it from 1964 to 1968.', 'French ones fought in Algeria.'],
  },
  f8: {
    maker: 'Vought', country: 'United States', role: 'Carrier fighter', mark: 'F-8E', flew: 'March 1955', built: '1,219', crew: '1',
    engine: 'Pratt & Whitney J57-P-20A turbojet with afterburner', kmh: 1974, mach: 1.8, span: 10.87, wiki: 'Vought_F-8_Crusader',
    story: [
      'A jet has to fly slowly to land on a ship, and that means pointing its nose up so high that the pilot cannot see the deck. The Crusader’s answer was to leave the body level and tilt the whole wing instead.',
      'It was the last American fighter with guns as its main weapon, so it was called the Last of the Gunfighters. In Vietnam its pilots claimed 19 aircraft for three lost. Only four of those fell to the guns alone. Most were hit by missiles.',
    ],
    facts: ['John Glenn, later an astronaut, crossed America in one in 1957: 3 hours and 23 minutes, the first supersonic crossing.', 'Several pilots took off with the wings still folded, and landed safely.', 'Camera versions photographed the missiles in Cuba in 1962.', 'The French Navy flew it too.'],
  },
  a6: {
    maker: 'Grumman', country: 'United States', role: 'All-weather carrier bomber', mark: 'A-6E', flew: 'April 1960', built: '693', crew: '2, side by side',
    engine: '2 × Pratt & Whitney J52 turbojets', kmh: 1037, span: 16.15, wiki: 'Grumman_A-6_Intruder',
    story: [
      'The Navy wanted an aircraft that could find its target in rain, in cloud and in the middle of the night. The Intruder did it with radar and an early computer. The bombardier sits beside the pilot, a little lower, and the two of them share the work.',
      'It is not fast and it is not pretty. But it carried a heavy load a long way, and it did so when other aircraft stayed on the ship. It served from the war in Vietnam to the 1990s.',
    ],
    facts: ['A tanker version, the KA-6D, gave fuel to other aircraft in the air.', 'The EA-6B Prowler, which jams radar, grew out of it and has four seats.', 'The US Navy retired it in February 1997.'],
  },
  v22: {
    maker: 'Bell and Boeing', country: 'United States', role: 'Tiltrotor transport', mark: 'MV-22B', flew: 'March 1989', built: 'About 400', crew: '3 or 4, with up to 24 troops',
    engine: '2 × Rolls-Royce T406 turboshafts, 6,150 hp each', kmh: 509, span: 13.97, wiki: 'Bell_Boeing_V-22_Osprey',
    story: [
      'A helicopter can land anywhere but is slow. An aeroplane is fast but needs a runway. The Osprey is both. It lifts off with its rotors pointing up. Then the engines tip forward, the rotors become propellers, and it flies away on its wings.',
      'The idea came after 1980, when an attempt to rescue American hostages in Iran failed. The Osprey took a long time to get right, with fatal crashes on the way. It joined the US Marines in 2007.',
    ],
    facts: ['It was the first tiltrotor to serve with any armed force.', 'To fit on a ship the rotors fold, and then the whole wing turns to lie along the body.', 'A shaft through the wing joins the two engines, so one can turn both rotors.', 'Japan flies it as well.'],
  },
  c5: {
    maker: 'Lockheed', country: 'United States', role: 'Heavy transport', mark: 'C-5A', flew: 'June 1968', built: '131', crew: '7',
    engine: '4 × General Electric turbofans, 51,000 lb of thrust each on the C-5M', kmh: 856, pace: 'Cruising speed', span: 67.89, wiki: 'Lockheed_C-5_Galaxy',
    story: [
      'It was built to carry what nothing else could: tanks, helicopters, even parts of other aircraft. The whole nose lifts up like a helmet’s visor, and there are doors at the back as well. Lorries can drive in at one end and out at the other.',
      'It stands on 28 wheels, to spread the load. Boeing lost the contest to build it, but used what it had learned for a passenger aircraft instead. That one was the 747.',
    ],
    facts: ['Its hold is one foot longer than the Wright brothers’ first flight.', 'In 1974 one dropped a Minuteman missile by parachute, and the missile lit its engine and flew.', 'The first wings wore out too soon, and all the early ones were given new ones in the 1980s.'],
  },
  p39: {
    maker: 'Bell', country: 'United States', role: 'Fighter', mark: 'P-39N', flew: 'April 1938', built: '9,588', crew: '1',
    engine: 'Allison V-1710-85, 1,200 hp, behind the pilot', kmh: 626, span: 10.36, wiki: 'Bell_P-39_Airacobra',
    story: [
      'Bell began with the gun and built the aircraft around it. A 37 mm cannon fires through the middle of the propeller. To make room for it, the engine moved behind the pilot and turns the propeller by a long shaft under the cockpit floor. The pilot gets in through a door, as in a car.',
      'It had no good supercharger, so it was weak high up, and the British and Americans were not very fond of it. The Soviet pilots loved it. Their battles were fought low down, where it was at its best. About half of those built went to them.',
    ],
    facts: ['It was the first fighter with a nose wheel.', 'Aleksandr Pokryshkin won 47 of his 59 victories in one, and Grigoriy Rechkalov won 44.', 'Half of the ten best Soviet aces scored most of their victories in it.'],
  },
  sunderland: {
    maker: 'Short Brothers', country: 'United Kingdom', role: 'Maritime patrol flying boat', mark: 'Sunderland Mk III', flew: 'October 1937', built: '749', crew: '9 to 11',
    engine: '4 × Bristol Pegasus XVIII radials, 1,065 hp each', kmh: 338, span: 34.39, wiki: 'Short_Sunderland',
    story: [
      'It was half ship, half aeroplane. It had two decks, six bunks, a galley with a stove and a proper toilet. The crew needed them, for a patrol over the Atlantic could last all day. They hunted submarines, and they landed on the sea to save people from sunken ships.',
      'It had so many guns that German airmen are said to have called it the Flying Porcupine. On 2 June 1943 eight Ju 88 fighters attacked one over the Bay of Biscay. Its crew shot down several and drove off the rest. One man died, and the pilot, Colin Walker, brought the wreck home to the beach.',
    ],
    facts: ['In September 1939 two of them rescued all 34 sailors of a torpedoed ship, the Kensington Court.', 'In the Berlin airlift they landed on a river, often with salt: they were already protected against rust.', 'It has no wheels. A trolley was fixed on to pull it ashore.'],
  },
  b757: {
    maker: 'Boeing', country: 'United States', role: 'Narrow-body airliner', mark: '757-200', flew: 'February 1982', built: '1,050', crew: '2, with about 200 passengers',
    engine: '2 × Rolls-Royce RB211 or Pratt & Whitney PW2000 turbofans', kmh: 850, pace: 'Cruising speed', span: 38.0, wiki: 'Boeing_757',
    story: [
      'It was meant to follow the 727: the same width, but longer, quieter and with two engines instead of three. It is strong for its size, so it can use short runways and airports high in the mountains. Later it carried people right across the Atlantic.',
      'On its first flight one of the engines stopped. The pilots got it going again and carried on with the test. Eastern Air Lines flew the first passengers on New Year’s Day 1983.',
    ],
    facts: ['Pilots who can fly a 757 can fly the much wider 767 as well.', 'The Vice President of the United States usually travels in one, called the C-32.', 'The last of them was built in October 2004.'],
  },
  bf110: {
    maker: 'Bayerische Flugzeugwerke (Messerschmitt)', country: 'Germany', role: 'Heavy fighter, then night fighter', mark: 'Bf 110 C', flew: 'May 1936', built: '6,170', crew: '2, sometimes 3',
    engine: '2 × Daimler-Benz DB 601, about 1,050 hp each', kmh: 475, span: 16.25, wiki: 'Messerschmitt_Bf_110',
    story: [
      'The Germans called it the Destroyer. It had two engines, long range and a noseful of guns, and in the first months of the war it did well. Then it was sent to protect bombers over England. It could not turn with a Hurricane or a Spitfire, and it needed protection itself.',
      'At night it found its real work. With radar on its nose it hunted British bombers in the dark, and nobody asked it to turn quickly. Most of the German night aces flew it.',
    ],
    facts: ['Heinz-Wolfgang Schnaufer claimed 121 victories in it, more than any other night pilot.', 'Some had guns that fired upward, to attack a bomber from underneath.', 'Rudolf Hess flew one to Scotland in 1941.'],
  },
  p61: {
    maker: 'Northrop', country: 'United States', role: 'Night fighter', mark: 'P-61B', flew: 'May 1942', built: '706', crew: '2 or 3',
    engine: '2 × Pratt & Whitney R-2800 Double Wasp radials', kmh: 589, span: 20.12, wiki: 'Northrop_P-61_Black_Widow',
    story: [
      'It was the first American aircraft designed from the start to hunt at night. There is a radar in the nose. A radar operator in the back guides the pilot until the target is just ahead. Then four 20 mm cannon fire from under the belly. It is named after a black spider with a deadly bite.',
      'On 30 January 1945 one of them put on a show over a prison camp in the Philippines. It looped and rolled low overhead, and the guards stood and stared. Meanwhile American soldiers crept up to the wire, and set more than 500 prisoners free.',
    ],
    facts: ['One called Lady in the Dark is credited, though not officially, with the last Allied air victory of the war.', 'After the war it was flown into thunderstorms on purpose, to study them.', 'It is as wide as many medium bombers.'],
  },
  b26: {
    maker: 'Martin', country: 'United States', role: 'Medium bomber', mark: 'B-26B', flew: 'November 1940', built: '5,288', crew: '7',
    engine: '2 × Pratt & Whitney R-2800 Double Wasp radials, about 2,000 hp each', kmh: 462, span: 21.64, wiki: 'Martin_B-26_Marauder',
    story: [
      'It had small wings for its weight, so it had to land very fast. New pilots were not ready for that, and many crashed. They called it the Widowmaker, and at one school in Florida they said “One a day in Tampa Bay”.',
      'Then the wings were made longer and the training better. In Europe it bombed bridges and airfields from medium height. By the end of the war it had lost a smaller share of its aircraft than any other American bomber.',
    ],
    facts: ['The Army ordered it from the drawings, before one had ever flown.', 'Four of them attacked Japanese carriers with torpedoes at Midway.', 'The black and white bands were painted on for D-Day, so that nobody on the same side would shoot.'],
  },
  b36: {
    maker: 'Convair', country: 'United States', role: 'Intercontinental bomber', mark: 'B-36J', flew: 'August 1946', built: '384', crew: '13 to 15',
    engine: '6 × Pratt & Whitney R-4360 pistons, 3,800 hp each, and 4 × General Electric J47 jets', kmh: 700, span: 70.1, wiki: 'Convair_B-36_Peacemaker',
    story: [
      'No combat aircraft has ever had longer wings. It was planned in 1941, in case bombers had to reach Germany from America. The six propellers are at the back of the wing and push. Four jets were added later. Crews said: “Six turning, four burning.”',
      'It could stay up for 40 hours. There were bunks and a small kitchen. To get from the front to the back, people lay on a little trolley in a long tunnel and pulled themselves along on a rope. It served for ten years and never dropped a bomb in war.',
    ],
    facts: ['One of them carried a working nuclear reactor, to see if an aircraft could ever use one.', 'The first one stood on two main wheels as tall as a man on a chair: 9 feet 2 inches. They were changed for sets of smaller ones.', 'It was meant to carry the tiny XF-85 Goblin fighter inside it.'],
  },
  b58: {
    maker: 'Convair', country: 'United States', role: 'Supersonic bomber', mark: 'B-58A', flew: 'November 1956', built: '116', crew: '3, one behind the other',
    engine: '4 × General Electric J79 turbojets with afterburner', kmh: 2122, mach: 2, span: 17.3, wiki: 'Convair_B-58_Hustler',
    story: [
      'It was the first bomber that could fly at twice the speed of sound. There was no room inside for the bomb, so it hung in a big pod underneath, with extra fuel. Each of the crew sat alone in a separate little cockpit.',
      'It broke record after record. On 5 March 1962 one flew from Los Angeles to New York and back, and set three records in a day. But it was dear to run and hard to fly. Of 116 built, 26 were lost in accidents, and it was retired after ten years.',
    ],
    facts: ['The seats closed like a clam shell, to protect the crew if they had to leave at Mach 2.', 'In 1963 one flew from Tokyo to London in 8 hours and 35 minutes.', 'Its sonic boom made it well known, and not well liked, on the ground.', 'The warnings in the cockpit were tapes of a woman’s voice, because young men listened to it better.'],
  },
  b47: {
    maker: 'Boeing', country: 'United States', role: 'Jet bomber', mark: 'B-47E', flew: 'December 1947', built: '2,042', crew: '3',
    engine: '6 × General Electric J47 turbojets, 7,200 lb of thrust each', kmh: 977, span: 35.4, wiki: 'Boeing_B-47_Stratojet',
    story: [
      'In 1945 a Boeing engineer, George Schairer, saw German research on wings that swept back. He sent word home at once: “Stop the bomber design.” The result was the Stratojet, with thin swept wings and engines in pods below them. Nearly every big jet since has the same shape.',
      'It was so smooth that it did not want to slow down. It needed one parachute to come in and another to stop. High up, the slowest and the fastest it could safely fly were only a few knots apart. Pilots called that the coffin corner.',
    ],
    facts: ['Rockets on its sides helped it off the ground.', 'In May 1954 one with cameras flew over the Soviet Union. MiG-17s came after it, but it got home.', 'It never bombed anyone in a war.', 'Its main wheels stand in line, like a bicycle’s.'],
  },
  gripen: {
    maker: 'Saab', country: 'Sweden', role: 'Multirole fighter', mark: 'JAS 39C', flew: 'December 1988', built: 'About 300', crew: '1',
    engine: 'Volvo RM12 turbofan with afterburner', kmh: 2100, mach: 2, span: 8.4, wiki: 'Saab_JAS_39_Gripen',
    story: [
      'Sweden planned to fight from its roads. If the airfields were bombed, the fighters would land on straight pieces of highway in the forest. So the Gripen is small, needs little runway, and can go again after ten minutes. One technician and five young soldiers do the work.',
      'It cannot balance by itself. Computers move the small wings in front many times a second. Early on they got it wrong, and in 1989 the first one crashed as it came in to land. The pilot, Lars Rådeström, walked away with a broken elbow. Four years later he had to eject from another, over Stockholm. Then the fault was found.',
    ],
    facts: ['The name means griffin, a beast that is half lion and half eagle.', 'JAS stands for the Swedish words for fighter, attack and reconnaissance.', 'Hungary, the Czech Republic, South Africa, Thailand and Brazil have bought it.'],
  },
  mirage2000: {
    maker: 'Dassault', country: 'France', role: 'Multirole fighter', mark: 'Mirage 2000C', flew: 'March 1978', built: '601', crew: '1',
    engine: 'SNECMA M53-P2 turbofan with afterburner', kmh: 2336, mach: 2.2, span: 9.13, wiki: 'Dassault_Mirage_2000',
    story: [
      'The old Mirage III was fast, but a delta wing makes a poor job of slow flight and tight turns. Dassault kept the delta and changed everything else. The new one is unstable on purpose, and four computers keep it straight. That makes it far more agile.',
      'It guarded France from 1984. Others fly it too: India, the United Arab Emirates, Taiwan, Greece and more. Indian ones bombed posts high in the mountains in the Kargil war of 1999.',
    ],
    facts: ['One version, the 2000N, was made to carry a nuclear missile.', 'The last one was delivered to Greece in November 2007.', 'It is twice as quick high up as it is near the ground: 2,336 km/h against 1,110.'],
  },
  su57: {
    maker: 'Sukhoi', country: 'Russia', role: 'Stealth fighter', mark: 'Su-57', flew: 'January 2010', built: 'More than 40, with 10 test aircraft', crew: '1',
    engine: '2 × Saturn AL-41F-1 turbofans with afterburner', kmh: 2135, mach: 2, span: 14.1, wiki: 'Sukhoi_Su-57',
    story: [
      'It is Russia’s first stealth aircraft, and it had to be more than hard to see. Its designers wanted it to turn and tumble like the Su-27 family. So the engine nozzles swivel, the fins turn whole, and the front edge of the body bends down in a turn.',
      'It took a long time. The first flight was in 2010, and the first one for the air force was to be delivered at the end of 2019. It crashed on Christmas Eve, before anyone could take it over. The type entered service in 2020.',
    ],
    facts: ['NATO calls it Felon.', 'Its weapons hide inside, in bays between and beside the engines.', 'Two of them were sent to Syria for a short trial in 2018.'],
  },
  md80: {
    maker: 'McDonnell Douglas', country: 'United States', role: 'Short-haul airliner', mark: 'MD-82', flew: 'October 1979', built: '1,191', crew: '2, with about 150 passengers',
    engine: '2 × Pratt & Whitney JT8D-200 turbofans', kmh: 811, pace: 'Cruising speed', span: 32.87, wiki: 'McDonnell_Douglas_MD-80',
    story: [
      'It began as a stretched DC-9, and it was a long stretch: over four metres more than the longest one before. The wings grew as well, and the engines were bigger and quieter. At first it was simply the DC-9 Super 80.',
      'Swissair flew it first, in October 1980. American Airlines bought hundreds, and left them in bare, polished metal. With both engines at the tail, it is quiet in front and very noisy at the back. People who worked with it called it the Mad Dog.',
    ],
    facts: ['One flew with a new kind of engine, a jet with curved propellers on the outside.', 'Some have gone on to a second life fighting forest fires.', 'The tail ends in a flat blade, like a screwdriver.'],
  },
  dh2: {
    maker: 'Airco, designed by Geoffrey de Havilland', country: 'United Kingdom', role: 'Single-seat fighter', mark: 'DH.2', flew: 'July 1915', built: '453', crew: '1',
    engine: 'Gnome Monosoupape 9-cylinder rotary, 100 hp', kmh: 150, span: 8.61, wiki: 'Airco_DH.2',
    story: [
      'In 1915 German fighters could shoot through their own propellers, and the British could not. So Geoffrey de Havilland put the engine behind the pilot. With nothing in front, the gun had a clear view.',
      'It reached France in February 1916 with No. 24 Squadron, the first British squadron equipped only with single-seat fighters. It was more than a match for the Fokker Eindecker. A year later faster German types had overtaken it.',
    ],
    facts: ['The first one was lost on its trials at the front.', 'New pilots crashed so many that it was called the Spinning Incinerator. Once they knew it, they found it easy to fly.', 'Lanoe Hawker, who led No. 24 Squadron, was shot down in one by Manfred von Richthofen, the Red Baron.', 'Germany’s great Oswald Boelcke died in a fight with DH.2s, when he and one of his own wingmen collided.'],
  },
  muromets: {
    maker: 'Russo-Baltic Wagon Factory, designed by Igor Sikorsky', country: 'Russian Empire', role: 'Airliner, then heavy bomber', mark: 'Type V', flew: '1913', built: 'More than 80', crew: '4 to 8',
    engine: '4 × Sunbeam piston engines', kmh: 121, pace: 'Cruising speed', span: 29.8, wiki: 'Sikorsky_Ilya_Muromets',
    story: [
      'It was built for comfort. Passengers had wicker chairs, a bedroom, heating, electric light and the first toilet in an aircraft. In February 1914 one took off with 16 people aboard, a record. That summer it flew from Saint Petersburg to Kiev and back.',
      'Then the war came, and it carried bombs instead. In December 1914 Russia formed the first squadron of heavy bombers. They flew more than 400 raids. German pilots were wary of them: the aircraft bristled with guns, and the wash of four propellers threw small fighters about.',
    ],
    facts: ['It is named after a hero of Russian folk tales.', 'Mechanics could climb out on the wing to mend an engine in flight.', 'It was the first aircraft with a gunner in the tail.', 'Only one was shot down in the whole war.'],
  },
  po2: {
    maker: 'Polikarpov', country: 'Soviet Union', role: 'Trainer and night bomber', mark: 'Po-2, called U-2 until 1944', flew: '1927', built: 'Between 20,000 and 33,000', crew: '2',
    engine: 'Shvetsov M-11 5-cylinder radial, 125 hp', kmh: 152, span: 11.4, wiki: 'Polikarpov_Po-2',
    story: [
      'It was meant to teach people to fly and to dust crops. In the war it became a night bomber, because there was nothing better to hand. German fighters found it very hard to hit: its top speed was close to the speed at which they fell out of the sky.',
      'The most famous crews were the women of the 588th Night Bomber Regiment. Near the target they let the engine idle and glided in, with only the sound of the wind. The Germans called them the Night Witches. They flew more than 23,000 sorties.',
    ],
    facts: ['Twenty-three women of the regiment became Heroes of the Soviet Union.', 'Because of the weight of the bombs they flew without parachutes until 1944.', 'It is the only biplane credited with the loss of a jet: in Korea an F-94 slowed down to catch one, and stalled.'],
  },
  wellington: {
    maker: 'Vickers-Armstrongs', country: 'United Kingdom', role: 'Medium bomber', mark: 'Wellington Mk I', flew: 'June 1936', built: '11,461', crew: '5 or 6',
    engine: '2 × Bristol Pegasus XVIII radials, 1,050 hp each', kmh: 378, span: 26.26, wiki: 'Vickers_Wellington',
    story: [
      'Under the cloth there is no ordinary frame. Barnes Wallis, who had worked on airships, wove the body from crossed strips of metal, like a basket. It was light and very strong.',
      'It bombed from the first days of the war. In December 1939, half of a formation of 24 was lost by day near Heligoland. After that it flew at night. No British bomber was built in greater numbers, and it was the only one in production from the start of the war to the end.',
    ],
    facts: ['Crews called it the Wimpy, after J. Wellington Wimpy, who eats hamburgers in the Popeye cartoons.', 'In 1943 factory workers gave up a weekend to build one in less than 24 hours.', 'Some carried a metal hoop 15 metres across, to set off mines in the sea.', 'One lay at the bottom of Loch Ness for 45 years. It is now in a museum.'],
  },
  lysander: {
    maker: 'Westland', country: 'United Kingdom', role: 'Army co-operation and secret missions', mark: 'Lysander Mk III (SD)', flew: 'June 1936', built: '1,786', crew: '1, with up to 3 passengers',
    engine: 'Bristol Mercury 9-cylinder radial, 870 hp', kmh: 341, span: 15.24, wiki: 'Westland_Lysander',
    story: [
      'The army wanted an aircraft to spot for its guns. In that job it was too slow to get away from fighters, and it suffered badly in 1940. But it could land in a very small space, and someone found a better use for that.',
      'On moonlit nights it slipped into fields in occupied France, painted dark, to drop secret agents and bring others home. A ladder was fixed to its side so that they could climb in and out quickly.',
    ],
    facts: ['Flights took place within a week of the full moon, because pilots needed its light to find the way.', 'The slats and flaps open by themselves as it slows down.', 'Two squadrons took 101 agents to occupied Europe and brought 128 back.'],
  },
  la7: {
    maker: 'Lavochkin', country: 'Soviet Union', role: 'Fighter', mark: 'La-7', flew: 'February 1944', built: '5,753', crew: '1',
    engine: 'Shvetsov ASh-82FN 14-cylinder radial, 1,850 hp', kmh: 661, span: 9.8, wiki: 'Lavochkin_La-7',
    story: [
      'It is an older fighter, the La-5, made smooth. Engineers sealed the gaps in the engine cover, tidied the wing and moved the oil cooler, and an experimental one gained 64 km/h with the same engine. The wing got metal spars; much of the rest was still wood.',
      'Its pilots thought it at least as good as any German fighter with a propeller. Ivan Kozhedub, the top Soviet ace, flew one with the number 27. In it he shot down his last 17 aircraft of the war.',
    ],
    facts: ['One of those 17 was a jet, a Messerschmitt Me 262.', 'Number 27 still exists, in a museum outside Moscow. It is the one you fly here.', 'Early ones had two cannon; three came in 1945.'],
  },
  do17: {
    maker: 'Dornier', country: 'Germany', role: 'Light bomber', mark: 'Do 17 Z-2', flew: 'November 1934', built: '2,139', crew: '4',
    engine: '2 × Bramo 323P 9-cylinder radials, about 1,000 hp each', kmh: 410, span: 18, wiki: 'Dornier_Do_17',
    story: [
      'Its thin body earned it the name Flying Pencil. The idea was a bomber fast enough to run away from fighters, and in 1937, at a meeting in Zürich, one was faster than the best foreign fighter there. By 1940 fighters had caught up.',
      'It fought in Poland, France, the Battle of Britain and Russia, and crews liked how it handled close to the ground. But it carried few bombs and not very far. The Ju 88 took its place, and production ended in 1940.',
    ],
    facts: ['It is said to have begun as a fast mail plane for six passengers, and to have been turned down because the cabin was too cramped.', 'Nobody has a complete one. In 2013 the wreck of one was lifted from the Goodwin Sands off Kent, 73 years after it came down there, and taken to the RAF Museum.', 'On 18 August 1940 nine of them attacked the airfield at Kenley almost at ground level. Four were destroyed and all the others damaged.'],
  },
  defiant: {
    maker: 'Boulton Paul', country: 'United Kingdom', role: 'Turret fighter', mark: 'Defiant Mk I', flew: 'August 1937', built: '1,064', crew: '2',
    engine: 'Rolls-Royce Merlin III V-12, 1,030 hp', kmh: 489, span: 11.99, wiki: 'Boulton_Paul_Defiant',
    story: [
      'It was made to meet bombers that came without fighters. The pilot would fly alongside and the gunner, in a turret with four machine guns, would do the shooting. The pilot had nothing to fire forwards. Then France fell, and the bombers came with fighters after all.',
      'Over Dunkirk one squadron claimed 37 aircraft in two sorties on a single day. Some German pilots seem to have taken it for a Hurricane and attacked from behind, straight into the guns. Once they knew better its losses were terrible, and it went over to flying at night, where it did well.',
    ],
    facts: ['The turret was so tight that the gunner could not wear an ordinary parachute.', 'Later, eight Defiants with a device called Moonshine could look like more than 100 aircraft on German radar.', 'One complete Defiant is left. It is in the RAF Museum at Cosford.', 'In the game its turret faces forward, so that you can aim with it.'],
  },
  blenheim: {
    maker: 'Bristol', country: 'United Kingdom', role: 'Light bomber', mark: 'Blenheim Mk IV', flew: 'June 1936', built: '4,422', crew: '3',
    engine: '2 × Bristol Mercury XV 9-cylinder radials, 920 hp each', kmh: 428, span: 17.17, wiki: 'Bristol_Blenheim',
    story: [
      'In 1934 Lord Rothermere, who owned the Daily Mail, asked for the fastest passenger aircraft in Europe. The one he got, called Britain First, flew at 494 km/h, faster than any fighter the RAF had. He gave it to the nation, and the Blenheim bomber was made from it.',
      'On the day Britain declared war a Blenheim was the first British aircraft to cross the German coast. By then new fighters had left it behind, and by day it was very vulnerable. Its crews went on with it all the same: against ships, against the barges meant for the invasion, and against power stations near Cologne.',
    ],
    facts: ['Some carried the first airborne radar used by British fighters. In July 1940 one of them shot down a Do 17 at night with its help, the first success of its kind.', 'The nose is cut away on the left so that the pilot can see to land.', 'Finland built 55 of them. Crews there called it Tin Henry.', 'One still flies in England, rebuilt with the short nose of the first version.'],
  },
  la5: {
    maker: 'Lavochkin', country: 'Soviet Union', role: 'Fighter', mark: 'La-5FN', flew: 'March 1942', built: '9,920', crew: '1',
    engine: 'Shvetsov M-82FN 14-cylinder radial, 1,960 hp', kmh: 648, span: 9.8, wiki: 'Lavochkin_La-5',
    story: [
      'The LaGG-3 was a poor fighter, and by early 1942 its designers were out of favour with Stalin. Working without orders, in a small hut beside an airfield, they fitted the big round engine of a bomber in place of its slim one. Test pilots were surprised at how good it was, and by July it was in production.',
      'Low down, where most battles in the east were fought, it was a match for the German fighters. Higher up it was not. Ivan Kozhedub, who became the top Allied ace, won his first victory in one on 6 July 1943 during the Battle of Kursk.',
    ],
    facts: ['To accelerate quickly the pilot had to move six levers. In a Fw 190 one lever did it all.', 'Exhaust gas leaked into the cockpit, so pilots often flew with the canopy open, against orders.', 'One landed on a German airfield by mistake in 1943, and the Germans tested it.', 'The last version is told from the first by the long air intake on top of its nose.'],
  },
  yak9: {
    maker: 'Yakovlev', country: 'Soviet Union', role: 'Fighter', mark: 'Yak-9', flew: '1942', built: '16,769', crew: '1',
    engine: 'Klimov M-105PF V-12, 1,250 hp', kmh: 591, span: 9.74, wiki: 'Yakovlev_Yak-9',
    story: [
      'It goes back to a trainer with two seats, the Yak-7. With metal in place of some of the wood it could carry more fuel and heavier guns. It reached the front late in 1942, played a large part over Kursk, and was built until 1948.',
      'There was a version for every job: long-range escort, bomber, trainer. The one you fly here is the Yak-9T, with a 37 mm cannon that fires through the propeller hub. It was used against tanks and ships, and one hit was usually enough to tear an aircraft apart.',
    ],
    facts: ['To make room for the long cannon, the cockpit of the Yak-9T was moved back 40 centimetres.', 'The later Yak-9K had a 45 mm cannon. Fired at low speed, it threw the pilot back and forth in the seat.', 'The French pilots of the Normandie-Niemen flew it before they were given the Yak-3.', 'North Korea still used it in the Korean War.'],
  },
  p11: {
    maker: 'PZL', country: 'Poland', role: 'Fighter', mark: 'P.11c', flew: 'August 1931', built: '325', crew: '1',
    engine: 'Bristol Mercury V S2 9-cylinder radial, about 600 hp', kmh: 390, span: 10.72, wiki: 'PZL_P.11',
    story: [
      'Its designer, Zygmunt Puławski, bent the wings like those of a gull so that the pilot could see over them, at a time when most fighters were still biplanes. People spoke of the Polish wing. He never saw this one fly: he was killed in a crash earlier in 1931.',
      'When it entered service it was perhaps the most advanced fighter in the world. By September 1939 it was old, slower than many of the bombers it was sent to stop. Polish pilots took off in it all the same, and are credited with at least 110 victories for about 100 of their own.',
    ],
    facts: ['The first aircraft shot down in the Second World War was a P.11, flown by Captain Mieczysław Medwecki, at dawn on 1 September 1939.', 'Twenty minutes later came the first Allied victory in the air, and that was scored in a P.11 too.', 'The ribs you see on the wing are the metal skin itself, pressed into waves to make it stiff.', 'One is left. It is in the Polish Aviation Museum in Kraków.'],
  },
  cr42: {
    maker: 'Fiat', country: 'Italy', role: 'Fighter', mark: 'CR.42 Falco', flew: 'May 1938', built: 'More than 1,800', crew: '1',
    engine: 'Fiat A.74 14-cylinder radial, 840 hp', kmh: 441, span: 9.7, wiki: 'Fiat_CR.42_Falco',
    story: [
      'Falco means falcon. It was a biplane with an open cockpit and fixed wheels that entered service in May 1939, when the rest of the world was changing to fast monoplanes. Italian pilots loved to turn, and there was very little that could turn with it.',
      'It fought over France, England, Malta, Greece and North Africa. British intelligence noted that it was exceptionally agile and "immensely strong", but Hurricanes and Spitfires could come and go as they pleased. More of them were built than of any other Italian aircraft of the war.',
    ],
    facts: ['Captain Mario Visintini won most of his victories in one over East Africa. He was the top biplane ace of the Second World War.', 'Some flew in the Battle of Britain, in November 1940, from bases in Belgium.', 'Belgium, Hungary and Sweden bought it too.', 'One was tried with an engine from Germany. It reached 518 km/h, and still nobody wanted another biplane.'],
  },
  d520: {
    maker: 'Dewoitine', country: 'France', role: 'Fighter', mark: 'D.520', flew: 'October 1938', built: 'About 900', crew: '1',
    engine: 'Hispano-Suiza 12Y-45 V-12, 950 hp', kmh: 560, span: 10.2, wiki: 'Dewoitine_D.520',
    story: [
      'The French air force asked for a modern fighter in 1936 and got a very good one, but the factory needed time. When the Germans attacked on 10 May 1940, 246 had been made and only 79 accepted. One group was ready to fight.',
      'It was slower than the Messerschmitt 109 and turned better. In a few weeks its pilots claimed 114 aircraft and lost 85 of their own. Afterwards it flew for almost everybody: Vichy France, the Free French, Italy, Bulgaria, and Germany, which trained pilots on it.',
    ],
    facts: ['A 20 mm cannon fires through the hub of the propeller, with two machine guns in each wing.', 'The pilot sits so far back because the main fuel tank is in front.', 'Pierre Le Gloan shot down German, Italian and British aircraft in it, as France changed sides around him.', 'The last one retired in September 1953.'],
  },
  ki43: {
    maker: 'Nakajima', country: 'Japan', role: 'Fighter', mark: 'Ki-43-II', flew: 'January 1939', built: '5,919', crew: '1',
    engine: 'Nakajima Ha-115 14-cylinder radial, 1,300 hp', kmh: 530, span: 10.84, wiki: 'Nakajima_Ki-43_Hayabusa',
    story: [
      'Hayabusa means peregrine falcon. The Army wanted a fighter that could turn like the old one and go faster, and everything was left out to keep it light: armour, heavy guns, even some of the metal. The first ones were not good enough. Special flaps, shaped like a butterfly’s wings, saved it.',
      'For the first months of the Pacific war it ruled the sky over Malaya, Burma and the Dutch East Indies. Then the enemy learned not to turn with it. It stayed in production to the end, and most of the Army’s aces won most of their victories in it.',
    ],
    facts: ['Americans called it the Army Zero. Its official Allied name was Oscar.', 'Its guns were two machine guns, about a quarter of what an American fighter carried.', 'The designer, Hideo Itokawa, later became the father of Japan’s space rockets. The asteroid Itokawa is named after him.', 'After the war, French pilots flew some in Indochina and Indonesians flew others.'],
  },
  pe2: {
    maker: 'Petlyakov', country: 'Soviet Union', role: 'Dive bomber', mark: 'Pe-2', flew: 'December 1939', built: 'About 11,400', crew: '3',
    engine: '2 × Klimov M-105 V-12, 1,100 hp each', kmh: 540, span: 17.16, wiki: 'Petlyakov_Pe-2',
    story: [
      'Vladimir Petlyakov was arrested in Stalin’s purges and put to work in a special prison for engineers. There his team designed a fighter for great heights. In May 1940 they were told to make it a dive bomber instead, and were given 45 days. They watched the prototype fly over Red Square from the roof of their prison.',
      'It worked, and Petlyakov was set free. The Pe-2 was so fast that the British Hurricanes sent to escort it over northern Russia had trouble keeping up. In the end three out of four of the Soviet Union’s twin-engined bombers were Pe-2s.',
    ],
    facts: ['Crews called it Peshka, the pawn in chess.', 'Petlyakov was killed in January 1942 as a passenger in one of his own aircraft.', 'A regiment of women led by Marina Raskova, and after her death by a man, Valentin Markov, flew it to the end of the war.', 'The red grilles under the wings are dive brakes.'],
  },
  sm79: {
    maker: 'Savoia-Marchetti', country: 'Italy', role: 'Bomber and torpedo bomber', mark: 'SM.79', flew: 'September 1934', built: 'About 1,240', crew: '6',
    engine: '3 × Alfa Romeo 126 or 128 9-cylinder radials, up to 860 hp each', kmh: 460, span: 20.2, wiki: 'Savoia-Marchetti_SM.79_Sparviero',
    story: [
      'It was designed as a fast transport for eight passengers, and entered for an air race to Australia, but was not ready in time. Then the air force noticed how fast it was. Between 1937 and 1939 these aircraft set 26 world records.',
      'The bomber got a hump on its back for the guns, and a tub below for the man who aimed. As a level bomber it often missed ships. With a torpedo, dropped from close to the water, it did not, and it became the most feared Italian aircraft of the war in the Mediterranean.',
    ],
    facts: ['Sparviero means sparrowhawk. British propaganda said that its crews called it the damned hunchback.', 'Under the cloth and plywood is a frame of steel tubes.', 'In 1942 one was flown by radio, full of explosives, at a British fleet. The control failed and it crashed in Algeria.', 'Lebanon flew it until about 1965. It gave its last two back to Italy, and those are the only complete ones left.'],
  },
  halifax: {
    maker: 'Handley Page', country: 'United Kingdom', role: 'Heavy bomber', mark: 'B Mk III', flew: 'October 1939', built: '6,178', crew: '7',
    engine: '4 × Bristol Hercules XVI 14-cylinder radials, 1,615 hp each', kmh: 454, span: 31.75, wiki: 'Handley_Page_Halifax',
    story: [
      'It went to war before the Lancaster and stayed in its shadow. The first ones, with Merlin engines, were slow and could be dangerous to handle. The Mark III, with Hercules radials, bigger fins and a clear nose, was a different aircraft, and its crews would not hear a word against it.',
      'Halifaxes made more than 73,000 bombing sorties. They also laid mines, hunted submarines, towed gliders and dropped agents into occupied Europe, jobs for which the Lancaster was not used much. More than 1,800 did not come back.',
    ],
    facts: ['The one you fly is LV907 of 158 Squadron, which was given every bad omen the crew could think of and named Friday the 13th. It survived 128 missions.', 'The head of Bomber Command thought the Halifax much worse than the Lancaster. Many of the men who flew it disagreed.', 'A chicken farmer on the island of Lewis used the body of one as a hen house. It is now part of the Halifax in the Yorkshire Air Museum.'],
  },
  tempest: {
    maker: 'Hawker', country: 'United Kingdom', role: 'Fighter', mark: 'Mk V', flew: 'September 1942', built: '1,702', crew: '1',
    engine: 'Napier Sabre IIB H-24, 2,420 hp', kmh: 700, span: 12.5, wiki: 'Hawker_Tempest',
    story: [
      'The Typhoon was fast, but its thick wing met a wall of air in a dive. Hawker gave it a new one, thin and curved, and the change was so great that the aircraft got a new name. Low down, it was the fastest fighter with a single propeller of the whole war.',
      'In June 1944 the first flying bombs came over the Channel, too fast for most fighters. Tempests shot down 638 of them, about a third of all that fell to aircraft. Then they moved to the continent and hunted trains, and jets as they came in to land.',
    ],
    facts: ['At first it was to be called the Typhoon II.', 'The engine has 24 cylinders in the shape of an H, and two crankshafts.', 'If the guns were empty, a pilot could put a wingtip under that of a flying bomb and tip it over.', 'The later Tempest II had a round engine and came too late for the war.'],
  },
  ar234: {
    maker: 'Arado', country: 'Germany', role: 'Jet bomber and reconnaissance aircraft', mark: 'Ar 234 B-2', flew: 'July 1943', built: '214', crew: '1',
    engine: '2 × Junkers Jumo 004B turbojets, about 1,980 lbf each', kmh: 742, span: 14.41, wiki: 'Arado_Ar_234_Blitz',
    story: [
      'It was the first jet bomber in the world to go to war. The body was so slim, and so full of fuel, that there was no room for wheels. The first ones took off from a trolley and landed on skids, which left them lying about the airfield. The B model was made a little wider and got a proper undercarriage.',
      'On 2 August 1944 one flew over the beaches of Normandy and photographed them all, untouched: the first reconnaissance flight by a jet. In March 1945 they attacked the bridge at Remagen again and again. By then there was hardly any fuel, and most stood on the ground.',
    ],
    facts: ['An Ar 234 was the last German aircraft over Britain, in April 1945.', 'To aim from high up, the pilot let the autopilot fly, swung the control column aside and bent over the bomb sight.', 'One prototype had four engines, and was the first aircraft with four jets to fly.', 'One is left, in the Smithsonian’s museum near Washington.', 'Real ones mostly had no guns at all. In the game you get some.'],
  },
  panther: {
    maker: 'Grumman', country: 'United States', role: 'Carrier fighter', mark: 'F9F-5', flew: 'November 1947', built: '1,385', crew: '1',
    engine: 'Pratt & Whitney J48 turbojet, 6,250 lbf', kmh: 932, span: 11.58, wiki: 'Grumman_F9F_Panther',
    story: [
      'Grumman had made the Wildcat, the Hellcat and the Bearcat. The Panther was its first jet: plain straight wings that behaved well over a ship, four cannon in the nose, and fuel tanks on the wingtips that never came off.',
      'On 3 July 1950, days after the Korean War began, one shot down a Yak-9: the first victory of a US Navy jet. Its main work was bombing and firing rockets at the ground. The MiG-15 was faster, but Panthers claimed seven of those as well.',
    ],
    facts: ['In November 1952 Lieutenant Royce Williams fought seven Soviet MiG-15s near the border and shot down four. It was kept secret for decades.', 'Neil Armstrong flew one in Korea. A cable strung across a valley cut a piece off the wing, and he had to eject.', 'John Glenn flew it too, and so did Ted Williams, the baseball star.', 'It was the first jet of the Blue Angels.'],
  },
  f84: {
    maker: 'Republic', country: 'United States', role: 'Fighter-bomber', mark: 'F-84G', flew: 'February 1946', built: '4,450', crew: '1',
    engine: 'Allison J35 turbojet, 5,560 lbf', kmh: 1001, span: 11.1, wiki: 'Republic_F-84_Thunderjet',
    story: [
      'Republic had built the Thunderbolt, and made the simplest jet it could: air goes in at the front, fire comes out at the back. The early ones were weak and gave a great deal of trouble. By the time of the Korean War it had grown up.',
      'Against the MiG-15 it was too slow. Against the ground it did more than any other: 86,408 sorties, and by the Air Force’s count 60 per cent of all the ground targets destroyed in the war.',
    ],
    facts: ['It needed so much runway that pilots called it the World’s Fastest Tricycle. They also said it had a device that sniffed for the dirt at the far end before it would lift off.', 'The F-84G was the first fighter built to be refuelled in the air, and the first with a single seat that could carry an atomic bomb.', 'It was the first aircraft of the Thunderbirds.', 'Some experiments had it hanging under a bomber, or fastened to the bomber’s wingtips.'],
  },
  canberra: {
    maker: 'English Electric', country: 'United Kingdom', role: 'Jet bomber', mark: 'B.2', flew: 'May 1949', built: 'About 1,350, counting those made in Australia and the United States', crew: '3',
    engine: '2 × Rolls-Royce Avon turbojets, 6,500 lbf each', kmh: 917, span: 19.51, wiki: 'English_Electric_Canberra',
    story: [
      'Britain’s first jet bomber had no guns. Its broad wings took it so high that for years no fighter could reach it. In February 1951 one became the first jet to cross the Atlantic without stopping for fuel, on its way to be shown to the Americans, who then built 403 as the B-57.',
      'It broke one record after another, and in 1957 climbed to 70,310 feet, more than 21 kilometres. It fought at Suez, over Malaya and Vietnam, and on both sides when India fought Pakistan. The RAF took its last ones out of service in 2006, 57 years after the first flight.',
    ],
    facts: ['In 1953 one won the air race from London to Christchurch in New Zealand, in 23 hours and 51 minutes. Nobody has beaten that time.', 'The black and yellow bands were painted on for the attack on Suez in 1956.', 'NASA still flies three of the American ones, up to the edge of space, for research.', 'Two of the crew sat in the dark behind the pilot, with hardly a window.'],
  },
  f106: {
    maker: 'Convair', country: 'United States', role: 'Interceptor', mark: 'F-106A', flew: 'December 1956', built: '342', crew: '1',
    engine: 'Pratt & Whitney J75 turbojet, 24,500 lbf with afterburner', kmh: 2455, mach: 2.3, span: 11.67, wiki: 'Convair_F-106_Delta_Dart',
    story: [
      'It had one job: to meet Soviet bombers before they reached America. Computers on the ground could steer it by radio, straight to the target, with the pilot along to manage things. The missiles waited inside a bay in the belly. They called it the Ultimate Interceptor.',
      'On 15 December 1959 Major Joseph Rogers flew one at 2,455.79 km/h, the world speed record. No aircraft with a single jet engine has officially gone faster since. The bombers never came, and the F-106 never fired a shot in anger.',
    ],
    facts: ['In 1970 one went into a flat spin over Montana and the pilot ejected. The aircraft then righted itself and slid to a stop on its belly in a snowy field, engine running. It was repaired, and is remembered as the Cornfield Bomber.', 'That same aircraft is in the US Air Force museum in Ohio.', 'It grew out of the F-102, with a waist like a bottle to slip through the sound barrier.', 'The last ones served as targets for missiles.'],
  },
  mig23: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Fighter', mark: 'MiG-23MF', flew: 'June 1967', built: '5,047', crew: '1',
    engine: 'Tumansky R-29 turbojet, about 27,500 lbf with afterburner', kmh: 2500, mach: 2.35, span: 13.97, wiki: 'Mikoyan-Gurevich_MiG-23',
    story: [
      'The MiG-21 was light and simple, with a short reach and a small radar. Its successor was to have a big radar, long-range missiles and still use short runways. The answer was wings that move: spread to land, half back to fight, all the way back to run.',
      'More were built than of any other aircraft with swinging wings. It was the first Soviet fighter that could find and hit a target flying below it, close to the ground. It accelerated like few others, but turned badly, and pilots had to treat it with respect.',
    ],
    facts: ['In July 1989 a pilot ejected from one over Poland when its engine seemed to fail. It recovered and flew on by itself for 900 kilometres, over Germany and the Netherlands, and crashed in Belgium.', 'The keel under the tail folds sideways for landing, or it would touch the ground.', 'The pilot looked back with a periscope in the frame of the canopy.', 'NATO called it the Flogger.'],
  },
  buccaneer: {
    maker: 'Blackburn', country: 'United Kingdom', role: 'Low-level strike aircraft', mark: 'S.2B', flew: 'April 1958', built: '211', crew: '2',
    engine: '2 × Rolls-Royce Spey turbofans, about 11,000 lbf each', kmh: 1074, mach: 0.95, span: 13.41, wiki: 'Blackburn_Buccaneer',
    story: [
      'The Royal Navy was worried by a new class of big Soviet cruisers. Rather than build cruisers too, it asked for an aircraft that could come in just above the waves, below the reach of their radar. Everything about it is made for that: thick skin, small wings, a bomb bay inside, and a door that turns over instead of opening.',
      'Small wings are bad for landing on ships, so air from the engines is blown over them, which gave almost half as much lift again. After the Navy’s big carriers were gone the RAF flew it. In 1991 it went to the Gulf War at short notice, to point lasers for other people’s bombs and then to drop its own.',
    ],
    facts: ['Its crews called it the Banana Jet, after the code name BNA.', 'The end of the tail splits into two big doors that open as an air brake.', 'In 1965 one flew from Canada to Scotland without refuelling, the first crossing of that kind by an aircraft of the Fleet Air Arm.', 'The last RAF ones retired in March 1994. The desert pink is that of the Gulf War.'],
  },
  tu22m: {
    maker: 'Tupolev', country: 'Soviet Union', role: 'Supersonic bomber', mark: 'Tu-22M3', flew: 'August 1969', built: '497', crew: '4',
    engine: '2 × Kuznetsov NK-25 turbofans, about 55,000 lbf each with afterburner', kmh: 1997, mach: 1.88, span: 34.28, wiki: 'Tupolev_Tu-22M',
    story: [
      'The Tu-22 was fast, unreliable and dangerous to land. Tupolev offered the government an improved version, and kept the name so that it would be approved. In truth it was a new aircraft, with swinging wings and engines in the body.',
      'Its prey was the aircraft carrier. It was to run in at supersonic speed and let go a missile as big as a fighter from hundreds of kilometres away. In the end it was used against land: in Afghanistan, Chechnya, Georgia, Syria, and in the war against Ukraine.',
    ],
    facts: ['NATO called it the Backfire.', 'For years nobody in the West was sure how far it could fly, and it was argued over in the talks on limiting nuclear weapons.', 'A cannon in the tail is aimed by a camera and a radar.', 'Ukraine inherited 60 of them and scrapped them all by 2006, except for a few in museums.'],
  },
  viscount: {
    maker: 'Vickers', country: 'United Kingdom', role: 'Short and medium-range airliner', mark: 'Type 810', flew: 'July 1948', built: '445', crew: '2, plus up to 75 passengers',
    engine: '4 × Rolls-Royce Dart 525 turboprops, 1,990 hp each', kmh: 566, span: 28.56, wiki: 'Vickers_Viscount',
    story: [
      'In the middle of the war a British committee sat down to think about the airliners of the peace. One of its ideas was a small one with turbines that turn propellers. On 29 July 1950 it carried paying passengers from London to Paris, the first scheduled flight of any aircraft with turbine engines.',
      'Regular service began in April 1953. After the shaking and roar of piston engines, people could not believe how quiet it was. Airlines all over the world bought it, even in the United States. Howard Hughes flew one and at once ordered fifteen.',
    ],
    facts: ['To show how smooth it was, people stood coins and pencils on end on the tables.', 'Its oval windows measure 48 by 66 centimetres, some of the biggest on any airliner.', 'The last flight with passengers in Britain was on 18 April 1996, exactly 43 years after the first regular service.'],
  },
  caravelle: {
    maker: 'Sud Aviation', country: 'France', role: 'Short and medium-range airliner', mark: 'Caravelle III', flew: 'May 1955', built: '282', crew: '3, plus 80 passengers',
    engine: '2 × Rolls-Royce Avon turbojets, about 11,400 lbf each', kmh: 805, pace: 'Cruising speed', span: 34.3, wiki: 'Sud_Aviation_Caravelle',
    story: [
      'The first jet airliners were made for oceans. France built one for shorter flights, and put its engines where nobody had before: on either side of the tail. The wing stayed clean, the cabin stayed quiet, and before long half the world’s small jets looked like that.',
      'To save time the nose and cockpit were taken over from the British Comet. Yvonne de Gaulle christened the first one in April 1955, before her husband was president. Airlines in Europe, Africa and America bought it, and the last ones flew until 2005.',
    ],
    facts: ['The windows are triangles with round corners: small, but you can look down as far as through a big one.', 'On one publicity flight it climbed over Paris, cut its engines and glided all the way to Dijon.', 'In the 1960s it learned to land by itself, among the first airliners that could.', 'United was the only airline in the United States that ordered it.'],
  },
  a350: {
    maker: 'Airbus', country: 'France, Germany, United Kingdom and Spain', role: 'Long-range airliner', mark: 'A350-900', flew: 'June 2013', built: 'More than 700 so far', crew: '2, plus about 315 passengers',
    engine: '2 × Rolls-Royce Trent XWB turbofans, 84,200 lbf each', kmh: 903, pace: 'Cruising speed', span: 64.75, wiki: 'Airbus_A350',
    story: [
      'When Boeing announced the Dreamliner, Airbus offered an older design with new engines. Airlines said, some of them in public, that this was not good enough. So Airbus began again with a clean sheet. The A350 is its first airliner made mostly of carbon fibre.',
      'It first carried passengers for Qatar Airways in January 2015. Its reach is enormous: the longest regular flights in the world, from Singapore to New York, more than 18 hours without a stop, are flown by a special version of it.',
    ],
    facts: ['XWB, the letters in the name of its engine, stand for extra wide body.', 'In the air the wing flaps move by themselves, a little at a time, to keep the best shape as the fuel burns away.', 'The dark mask round the cockpit windows is the quickest way to tell it from every other airliner.'],
  },
  solar: {
    maker: 'Solar Impulse', country: 'Switzerland', role: 'Solar-powered aircraft', mark: 'HB-SIB', flew: 'June 2014', built: '1, after a smaller prototype', crew: '1',
    engine: '4 × electric motors, 17.4 hp each', kmh: 140, span: 71.9, wiki: 'Solar_Impulse',
    story: [
      'Bertrand Piccard, who had been round the world in a balloon, and the engineer André Borschberg wanted to do it again without a drop of fuel. The wing is wider than a jumbo jet’s and covered in solar cells. The whole aircraft weighs 2.3 tonnes, little more than a large car.',
      'They left Abu Dhabi on 9 March 2015, taking turns alone in the tiny cockpit, and were back on 26 July 2016. By day it climbed and filled its batteries. By night it glided down slowly and used them. From Japan to Hawaii Borschberg flew for 117 hours and 52 minutes.',
    ],
    facts: ['That flight over the Pacific is still the longest that any pilot has flown alone in an aeroplane.', 'The batteries got too hot on the way. They had to be replaced, and the journey stopped in Hawaii for nine months.', 'The pilot could sleep for 20 minutes at a time, while the autopilot kept watch.', 'Over a day and a night the motors of the smaller prototype averaged about 8 horsepower, much the same as the engine of the Wright brothers.'],
  },
  tnca: {
    maker: 'TNCA', country: 'Mexico', role: 'Trainer and utility aircraft', mark: 'Serie A', flew: 'May 1917', built: '28', crew: '2',
    engine: 'TNCA Aztatl 6-cylinder radial, 60 hp', kmh: 129, span: 10.15, wiki: 'TNCA_Serie_A',
    story: [
      'In the middle of the Mexican Revolution, and with a world war cutting off supplies from Europe, Mexico decided to make its own aircraft. The engineer Francisco Santarini turned a French monoplane into a biplane, and it flew in November 1916. The third one, flown on 16 May 1917, had a Mexican engine and a Mexican propeller as well: the first aircraft built entirely in the country.',
      'On 6 July 1917 one was taken by train to Pachuca, and Horacio Ruiz Gaviño flew it back to Mexico City with 534 letters and 67 postcards. He followed the railway line and took 57 minutes. That was the first airmail flight in Mexico.',
    ],
    facts: ['It also made the first loops in Mexico, the first flight at night, and the first film from the air.', 'Put on floats at Veracruz, it became the country’s first seaplane.', 'President Venustiano Carranza gave two to El Salvador.', 'The name of the propeller, Anáhuac, is the old Aztec word for the heart of Mexico.'],
  },
  azcarate: {
    maker: 'Azcárate, built by TNCA', country: 'Mexico', role: 'Reconnaissance aircraft and light bomber', mark: 'O-E-1', flew: '1928', built: 'At least 1, and some trainers', crew: '2',
    engine: 'Wright 9-cylinder radial, about 150 hp', kmh: 165, span: 10.5, wiki: 'Azcárate_O-E-1',
    story: [
      'Brigadier General Juan Francisco Azcárate was an engineer as well as a soldier. He designed a sturdy two-seater whose lower wing is much smaller than the upper one, and the state workshops near Mexico City built it. There was a training version, too.',
      'On 30 September 1928 the pilot Gustavo León and the mechanic Ricardo González set off in one to fly round the whole of Mexico. They came home on 18 December, after 58 hops and 10,986 kilometres.',
    ],
    facts: ['A biplane with one small wing is called a sesquiplane: a one-and-a-half-winger.', 'The triangle on the wings, red, white and green, is still the badge of the Mexican Air Force.', 'One can be seen in the Mexican Air Force Museum.'],
  },
  tbd: {
    maker: 'Douglas', country: 'United States', role: 'Torpedo bomber', mark: 'TBD-1', flew: 'April 1935', built: '130', crew: '3',
    engine: 'Pratt & Whitney R-1830 Twin Wasp 14-cylinder radial, 900 hp', kmh: 332, span: 15.24, wiki: 'Douglas_TBD_Devastator',
    story: [
      'When it joined the fleet in 1937 it was perhaps the most modern naval aircraft in the world: all metal, one wing, a closed cockpit, and wings that folded by themselves. Five years later the world had moved on, and it had not.',
      'On 4 June 1942, at Midway, 41 of them went in low and slow, without fighters, against the Japanese carriers. Six came back, and not one torpedo hit. But the Japanese fighters were down at the water after them when the dive bombers arrived high above, and sank three carriers in minutes.',
    ],
    facts: ['Ensign George Gay was the only man of the 30 of Torpedo Squadron 8 who took off from the Hornet that day and lived. He watched the battle from the water, hiding under his seat cushion.', 'The torpedo could not be dropped at more than 115 mph, about 185 km/h.', 'The wheels stick out by 25 centimetres when they are up, to save the aircraft in a belly landing.', 'None is left on land. All that remain are at the bottom of the sea.'],
  },
  mig3: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Fighter', mark: 'MiG-3', flew: 'October 1940', built: '3,422', crew: '1',
    engine: 'Mikulin AM-35A V-12, 1,350 hp', kmh: 640, span: 10.2, wiki: 'Mikoyan-Gurevich_MiG-3',
    story: [
      'Artem Mikoyan and Mikhail Gurevich made their name with this one. It was built to fight very high up, around a huge engine meant for bombers, and above 7,000 metres it was faster than anything the Germans had.',
      'The war was fought much lower down. There it was heavy, and slower than a Messerschmitt. The survivors went to defend cities against bombers and spy aircraft, which was what they were good at. Production stopped because its engine factory was needed for the Il-2.',
    ],
    facts: ['At the height it was made for it did 640 km/h. Near the ground it could manage only 505.', 'Stalin himself sent the telegram that asked for more Il-2s and so ended it.', 'Alexander Pokryshkin, one of the greatest Soviet aces, won his first victories in one and always spoke well of it.', 'One was tried with a propeller of six blades, to catch German spy aircraft high above Moscow.'],
  },
  condor: {
    maker: 'Focke-Wulf', country: 'Germany', role: 'Airliner, then maritime patrol bomber', mark: 'Fw 200 C', flew: 'July 1937', built: '276', crew: '5',
    engine: '4 × Bramo 323R 9-cylinder radials, 1,200 hp each', kmh: 380, span: 32.85, wiki: 'Focke-Wulf_Fw_200_Condor',
    story: [
      'It was made to carry 26 passengers across the Atlantic. In August 1938 one flew from Berlin to New York without a stop, in 24 hours and 56 minutes, the first aeroplane to do so. A few months later one went to Tokyo.',
      'In the war it hunted ships far out over the ocean, bombed them, and told the submarines where the convoys were. Winston Churchill called it the "Scourge of the Atlantic". But it was still an airliner inside, and with all that weight some broke their backs when they landed.',
    ],
    facts: ['The yellow ring round the world is the badge of its wing, Kampfgeschwader 40.', 'Britain put fighters on merchant ships, fired off by a catapult, mainly to deal with it.', 'On 14 April 1945 one flew the last scheduled service of the German airline in the war, from Barcelona to Berlin.', 'A single one has been put back together, out of a wreck from the sea and other parts. It is in Berlin.'],
  },
  ki61: {
    maker: 'Kawasaki', country: 'Japan', role: 'Fighter', mark: 'Ki-61-I', flew: 'December 1941', built: '3,078', crew: '1',
    engine: 'Kawasaki Ha-40 inverted V-12, 1,175 hp', kmh: 580, span: 12, wiki: 'Kawasaki_Ki-61_Hien',
    story: [
      'Hien means flying swallow. Its engine was a Daimler-Benz built in Japan, the same as in the Messerschmitt, and it hung upside down in a long sharp nose. All other Japanese fighters built in numbers had round engines, so the Allies thought at first that this one was German, and then that it was Italian.',
      'It could dive, which other Japanese fighters could not do well. The engine was difficult to make and to look after, above all in the jungle of New Guinea. At home it climbed against the B-29 bombers, and some pilots rammed them.',
    ],
    facts: ['The Allied name was Tony.', 'Prototypes were in the air on 18 April 1942, when American bombers attacked Japan for the first time.', 'A bombing raid destroyed the engine factory in 1945. The 275 bodies left without engines were given round ones, and became the excellent Ki-100.', 'The red tail is that of the 244th Regiment, which guarded Tokyo.'],
  },
  me323: {
    maker: 'Messerschmitt', country: 'Germany', role: 'Heavy transport', mark: 'Me 323 D', flew: 'January 1942', built: '198', crew: '5, plus gunners',
    engine: '6 × Gnome-Rhône 14N 14-cylinder radials, 1,140 hp each', kmh: 285, span: 55.2, wiki: 'Messerschmitt_Me_323_Gigant',
    story: [
      'It began as a glider, the Me 321, designed in a great hurry to land tanks in England. Towing it took three aircraft at once. So Messerschmitt gave it six French engines and ten wheels, and it could take off on its own with a truck, a gun or 130 soldiers inside.',
      'It is a frame of steel tubes covered with wood and cloth. In the spring of 1943 these giants carried supplies from Sicily to Tunisia. On 22 April, 27 of them were caught over the sea by seven squadrons of fighters. Most were lost, with the fuel and ammunition they carried.',
    ],
    facts: ['The nose opens in two halves like a cupboard, and you could drive straight in.', 'A flight engineer sat inside each wing, in a cabin between the engines.', 'It was the biggest landplane that carried cargo in the whole war.', 'In 2012 a nearly complete wreck was found in the sea off Sardinia.'],
  },
  a26: {
    maker: 'Douglas', country: 'United States', role: 'Attack bomber', mark: 'A-26B', flew: 'July 1942', built: '2,503', crew: '3',
    engine: '2 × Pratt & Whitney R-2800 Double Wasp 18-cylinder radials, 2,000 hp each', kmh: 578, span: 21.34, wiki: 'Douglas_A-26_Invader',
    story: [
      'Two of the best American engines, a slim body and room for a great many guns. With eight in the nose and three in each wing, some could fire fourteen heavy machine guns forwards at once. It reached Europe in 1944.',
      'Then it would not go away. It flew the first American bombing raid on North Korea, in June 1950. The French had it in Indochina. In the 1960s it was rebuilt and hunted trucks at night along the Ho Chi Minh Trail. The last one left the US Air Force in 1972.',
    ],
    facts: ['From 1948 it was called the B-26, which had been the name of a different bomber, the Marauder. People have mixed them up ever since.', 'The turrets have nobody in them. One man in the middle aimed both, through a periscope.', 'After the wars some became fire bombers, and others fast business aircraft.'],
  },
  he162: {
    maker: 'Heinkel', country: 'Germany', role: 'Jet fighter', mark: 'He 162 A-2', flew: 'December 1944', built: 'About 120 delivered', crew: '1',
    engine: 'BMW 003 turbojet, about 1,760 lbf', kmh: 840, span: 7.2, wiki: 'Heinkel_He_162',
    story: [
      'In September 1944 Germany was short of metal, fuel, time and pilots. It asked for a jet that could be made of wood by carpenters. Heinkel won on 25 September, and the first one flew on 6 December. Some officials imagined that boys from glider schools would fly it.',
      'It was much too tricky for that. The glue ate into the wood, and on its second flight the first one came apart and killed the pilot. One wing had it for the last weeks of the war. Eric Brown, the British test pilot, thought it could have been a first-rate fighter, for experts.',
    ],
    facts: ['It had fuel for about half an hour.', 'It was one of the first aircraft with an ejection seat, for the engine is right behind the pilot’s head.', 'The wingtips were bent down as a quick cure when it proved unsteady.', 'Its programme was called Volksjäger, the People’s Fighter.'],
  },
  bearcat: {
    maker: 'Grumman', country: 'United States', role: 'Carrier fighter', mark: 'F8F-2', flew: 'August 1944', built: '1,265', crew: '1',
    engine: 'Pratt & Whitney R-2800 Double Wasp 18-cylinder radial, 2,250 hp', kmh: 732, span: 10.92, wiki: 'Grumman_F8F_Bearcat',
    story: [
      'After Midway a group of pilots told Grumman what they wanted most: climb. So Grumman took the engine of the Hellcat and built the smallest aircraft that could carry it, a fifth lighter and 80 km/h faster. The first squadrons were on their way to the Pacific when the war ended.',
      'In 1946 an ordinary one, straight from the factory, took off and was at 10,000 feet 94 seconds later. Jets needed years to do better. It fought at last in Indochina, with the French, but its real fame came in racing.',
    ],
    facts: ['It was the second aircraft of the Blue Angels, who changed to it in 1946, their very first year.', 'A Bearcat called Rare Bear reached 528 mph, 850 km/h, in 1989, a record for aircraft with piston engines.', 'The wingtips were meant to snap off cleanly if a pilot pulled too hard. One side did not always go with the other, and the idea was dropped.', 'It won the first air race at Reno, in 1964.'],
  },
  p80: {
    maker: 'Lockheed', country: 'United States', role: 'Jet fighter', mark: 'F-80C', flew: 'January 1944', built: '1,715', crew: '1',
    engine: 'Allison J33 turbojet, 4,600 lbf', kmh: 956, span: 11.81, wiki: 'Lockheed_P-80_Shooting_Star',
    story: [
      'In June 1943 Kelly Johnson of Lockheed promised a jet in 180 days. He put a small team behind the factory, under a rented circus tent, and allowed nobody to disturb them. They were ready after 143. The team was called the Skunk Works, and later built the U-2 and the SR-71.',
      'It was too late to fight in Europe: two were in Italy when the war ended. In Korea it was the first American jet in action, until the MiG-15 came and showed that straight wings were out of date. Afterwards it was still good at attacking targets on the ground.',
    ],
    facts: ['Richard Bong, the greatest American ace, was killed in one on 6 August 1945.', 'In June 1947 one set a world speed record of 623.73 mph, just over 1,000 km/h.', 'On 8 November 1950 Lieutenant Russell Brown claimed a MiG-15 in what was for years called the first fight between jets. Soviet records do not show the loss.', 'Made longer, with a second seat, it became the T-33 trainer, and far more of those were built.'],
  },
  hawkeye: {
    maker: 'Grumman', country: 'United States', role: 'Airborne early warning aircraft', mark: 'E-2C', flew: 'October 1960', built: '313', crew: '5',
    engine: '2 × Allison T56 turboprops, about 5,100 hp each', kmh: 648, span: 24.56, wiki: 'Grumman_E-2_Hawkeye',
    story: [
      'A ship’s radar cannot look over the horizon. The Hawkeye takes the radar up to 9,000 metres. The disc on its back is 7.3 metres across and turns all the time, and three people in the back watch their screens and tell the fighters where to go.',
      'It was the first aircraft designed from the start for this work, and it has done it for the US Navy since 1964: over Vietnam, over Libya, and in both wars against Iraq. Israel, Egypt, Japan, France, Singapore, Taiwan and Mexico have flown it too.',
    ],
    facts: ['Crews call it the Hummer, because of the sound of its engines.', 'There are four fins, because the disc spoils the air for a single tall one.', 'The Naval Reserve used some to track drug smugglers.', 'The disc sinks by about half a metre, so that the aircraft fits into the hangar of a ship.', 'Real ones carry no weapons at all. In the game you get some.'],
  },
  jaguar: {
    maker: 'SEPECAT', country: 'France and United Kingdom', role: 'Attack aircraft', mark: 'GR.1', flew: 'September 1968', built: '573', crew: '1',
    engine: '2 × Rolls-Royce Turbomeca Adour turbofans, about 7,300 lbf each with afterburner', kmh: 1699, mach: 1.6, span: 8.69, wiki: 'SEPECAT_Jaguar',
    story: [
      'Britain and France both wanted a trainer. By the time they had finished talking, they had an attack aircraft that could carry an atom bomb. It was the first warplane the two countries made together, some years before the Tornado.',
      'It was made to fly fast at treetop height and to use rough strips. In April 1975 one landed on the unfinished M55 motorway in Lancashire, was loaded with bombs, and took off again. In 1991 British and French ones flew in the Gulf War.',
    ],
    facts: ['Hardly any other aircraft has carried missiles on top of the wing. It left the places underneath free for bombs.', 'A joke in the RAF said that it only took off because the earth is round.', 'In 1995 RAF ones pointed lasers over Bosnia so that Harriers could hit their targets.', 'India still flies it, the only country that does. In 2025 it bought twenty old ones from Oman for spare parts.'],
  },
  pucara: {
    maker: 'FMA', country: 'Argentina', role: 'Ground-attack aircraft', mark: 'IA 58A', flew: 'August 1969', built: '110', crew: '2',
    engine: '2 × Turbomeca Astazou XVIG turboprops, about 980 hp each', kmh: 500, span: 14.5, wiki: 'FMA_IA_58_Pucará',
    story: [
      'It was designed and built in Córdoba, for a big country with few good airfields. Before it had engines it flew as a glider, in December 1967, to see whether the shape was right. The legs are tall, the tyres soft, and the crew sit high, one behind the other, with armour around them.',
      'In 1982 it was flown from grass strips on the Falkland Islands, the Malvinas to Argentina. British soldiers of the SAS landed at Pebble Island by night and blew up six on the ground. Another was hit by the first Stinger missile ever fired in battle.',
    ],
    facts: ['A pucará is a stone fortress built on a hill by the people of the Andes.', 'At first it was called Delfín, the dolphin.', 'Uruguay, Colombia and Sri Lanka flew it too.', 'In 2007 one flew with fuel made partly of soya beans.', 'One captured in 1982 is in a museum in Doncaster, in England.'],
  },
  superetendard: {
    maker: 'Dassault', country: 'France', role: 'Carrier strike fighter', mark: 'Super Étendard', flew: 'October 1974', built: '85', crew: '1',
    engine: 'Snecma Atar 8K-50 turbojet, about 11,000 lbf', kmh: 1205, span: 9.6, wiki: 'Dassault-Breguet_Super_Étendard',
    story: [
      'It was a modest improvement of an older French carrier jet, with a new radar and one very good missile, the Exocet, which flies just above the waves. Argentina ordered 14. When the war of 1982 began, five aircraft and five missiles had arrived.',
      'They flew from Tierra del Fuego, at the far south of the country, and took on fuel in the air. On 4 May two aircraft found the destroyer HMS Sheffield, which caught fire and later sank. On 25 May two missiles struck the container ship Atlantic Conveyor. None of the five aircraft was lost.',
    ],
    facts: ['Étendard is the French word for a battle standard, a flag.', 'The one you fly wears the grey and white of the 2nd Naval Fighter and Attack Squadron.', 'France lent five to Iraq in 1983, to attack ships in the Persian Gulf.', 'The last French one was launched from the carrier Charles de Gaulle on 16 March 2016.'],
  },
  pulqui2: {
    maker: 'FMA', country: 'Argentina', role: 'Prototype jet fighter', mark: 'IAe 33', flew: 'June 1950', built: '4 that flew, and one for tests on the ground', crew: '1',
    engine: 'Rolls-Royce Nene II turbojet, about 5,000 lbf', kmh: 1080, span: 10.6, wiki: 'FMA_IAe_33_Pulqui_II',
    story: [
      'Pulqúi means arrow in the language of the Mapuche. After the war Kurt Tank, who had designed the Fw 190, came to Córdoba with part of his team, and Argentina set out to build one of the best fighters in the world. In February 1951 he flew it himself before President Perón and the people of Buenos Aires.',
      'It was fast, and dangerous near the stall. Two of the prototypes crashed and killed their pilots. Money ran out, Perón fell in 1955, and Tank went to India. A last one flew in 1959, but by then second-hand Sabres from the United States cost very little.',
    ],
    facts: ['There had been a Pulqui before it, in 1947, the first jet built in Latin America.', 'During the uprising of September 1955 the only one left flew real combat missions.', 'It looks like a MiG-15, but its shape goes back to a jet that Tank had been drawing in Germany at the end of the war.', 'The last one is in the National Aeronautics Museum at Morón, near Buenos Aires.'],
  },
  yf23: {
    maker: 'Northrop and McDonnell Douglas', country: 'United States', role: 'Prototype stealth fighter', mark: 'YF-23A', flew: 'August 1990', built: '2', crew: '1',
    engine: '2 × Pratt & Whitney YF119 turbofans, 35,000 lbf class with afterburner', kmh: 2335, mach: 2.2, span: 13.29, wiki: 'Northrop_YF-23',
    story: [
      'The US Air Force wanted a stealth fighter and let two teams build one each. Northrop’s has wings like diamonds, and only two tail surfaces, which do the work of four. The exhaust runs out through open troughs lined with special tiles, so that a missile from below sees very little heat.',
      'It was thought to be faster and harder to detect than its rival, the YF-22. The rival turned better, and its team fired missiles for the cameras. On 23 April 1991 the Air Force chose the YF-22, which became the Raptor. The two YF-23s flew for only about four months.',
    ],
    facts: ['The dark one was called Gray Ghost, and the light one Spider.', 'For a short while there was a red hourglass under the body, like the one on a black widow spider.', 'Without afterburners it could cruise at Mach 1.72.', 'Both are in museums now, in Ohio and in California.'],
  },
  dox: {
    maker: 'Dornier', country: 'Germany', role: 'Flying-boat airliner', mark: 'Do X', flew: 'July 1929', built: '3', crew: '10 to 14, plus 66 to 100 passengers',
    engine: '12 × Curtiss Conqueror V-12, 600 hp each', kmh: 242, span: 47.8, wiki: 'Dornier_Do_X',
    story: [
      'Claude Dornier wanted to build a ship that could fly. It had three decks, a smoking room with a bar, a dining room and beds, and it was the biggest and heaviest aircraft in the world. The pilots only steered: an engineer in a room of his own looked after twelve throttles.',
      'On 3 November 1930 it set off for New York. In Lisbon a tarpaulin touched a hot exhaust pipe and one wing burned. It arrived in August 1931, almost ten months later. It was admired everywhere and no airline bought it, for it needed enormous amounts of fuel and could hardly climb higher than 500 metres.',
    ],
    facts: ['On 21 October 1929 it took off with 169 people, nine of them stowaways. Nobody carried more for twenty years.', 'Six engines pull and six push.', 'Two more were built for Italy.', 'The great one ended in a museum in Berlin, and was destroyed there in the war.', 'It had no wheels. The game lends it some for its runways.'],
  },
  vc10: {
    maker: 'Vickers', country: 'United Kingdom', role: 'Long-range airliner', mark: 'Type 1101', flew: 'June 1962', built: '54', crew: '4, plus up to 151 passengers',
    engine: '4 × Rolls-Royce Conway turbofans, 21,000 lbf each', kmh: 933, span: 44.55, wiki: 'Vickers_VC10',
    story: [
      'The British airline BOAC flew to Africa and Asia, where many runways were short, hot and high up. Boeing’s 707 could not take off from them with a full load. Vickers put the engines at the back, and kept the whole wing free for flaps. It went up like a lift, and passengers loved the quiet.',
      'It came just as the runways were being made longer, and it burned more fuel than the 707. Only 54 were built. The Royal Air Force kept it until September 2013, in the end as a tanker, and it refuelled fighters over the Falklands and Iraq.',
    ],
    facts: ['One crossed the Atlantic in 5 hours and 1 minute. No other airliner slower than sound did better for 41 years, until a storm pushed a jumbo jet along in February 2020.', 'With the similar Soviet Il-62, it is the only airliner with four engines at the tail.', 'Several are in museums in England, and one of them belonged to the Sultan of Oman.'],
  },
  extra300: {
    maker: 'Extra Flugzeugbau', country: 'Germany', role: 'Aerobatic aircraft', mark: '330LX', flew: 'May 1988', built: 'Unknown', crew: '1 or 2',
    engine: 'Lycoming AEIO-580 flat-six, 315 hp', kmh: 380, pace: 'Cruising speed', span: 8, wiki: 'Extra_EA-300',
    story: [
      'Walter Extra trained as an engineer and flew in the world championships of aerobatics for Germany. The aircraft he could buy were not good enough, so he built his own. The 300 has a wing of carbon fibre that is the same above and below, so that it flies upside down just as well.',
      'It can bear ten times its own weight, up or down, which is about as much as a person can. Champions all over the world fly it, and so do air display teams. In the hangar it looks like a toy. In the air little else can roll so fast.',
    ],
    facts: ['Patty Wagstaff, three times champion of the United States, has flown Extras since the 1980s.', 'The wire frame on the wingtip is a sight: the pilot measures angles with it against the horizon.', 'The chequers under the wing tell the judges which side they are looking at.'],
  },
  pulqui1: {
    maker: 'FMA', country: 'Argentina', role: 'Fighter prototype', mark: 'I.Ae. 27', flew: '9 August 1947', built: '1', crew: '1',
    engine: 'Rolls-Royce Derwent 5 turbojet, 1,630 kg of thrust', kmh: 720, span: 10.5, wiki: 'FMA_I.Ae._27_Pulqui_I',
    story: [
      'The French engineer Émile Dewoitine, who had designed the D.520, came to Córdoba after the war and led a team of Argentine and Italian engineers. In little more than a year they had a jet. Lieutenant Osvaldo Weiss flew it for the first time on 9 August 1947.',
      'It was the first jet built in Argentina, and the first in Latin America. It was not a good fighter: the engine and its air ducts filled the body, so the fuel had to go into the wings, and there was not much of it. A better one, the Pulqui II, was already on the drawing board.',
    ],
    facts: ['The air comes in through the nose and passes on both sides of the pilot.', 'Four 20 mm cannon were planned. They were never fitted.', 'First its wingtips were round, and it measured 11.25 metres. Later they were cut off square.', 'It has been restored, and you can see it in the National Museum of Aeronautics at Morón, near Buenos Aires.'],
  },
  nancu: {
    maker: 'FMA', country: 'Argentina', role: 'Escort fighter prototype', mark: 'I.Ae. 30', flew: '17 July 1948', built: '1, and two unfinished', crew: '1',
    engine: 'Two Rolls-Royce Merlin 604 V-12s, 1,800 hp each', kmh: 740, span: 15, wiki: 'I.Ae._30_Ñancú',
    story: [
      'Argentina had bought Lincoln bombers from Britain and wanted a fast fighter to go with them. The Italian designer Cesare Pallavicino drew one round two Merlin engines. It looked much like the British Hornet, but it was made of metal and not of wood. It is named after an eagle of Patagonia.',
      'On a flight from Córdoba to Buenos Aires it reached 780 km/h, a record for a piston-engined aircraft in South America that has never been beaten. But the air force had already seen a jet. When a pilot damaged the Ñancú in a bad landing early in 1949, nobody repaired it. All three were broken up.',
    ],
    facts: ['Six 20 mm cannon were to go in the nose. It never carried any.', 'The pilot of the first flight, Edmundo Osvaldo Weiss, had made the first flight of the Pulqui I the year before.', 'Each propeller has four blades.', 'The pilot walked away from that last landing without a scratch.'],
  },
  calquin: {
    maker: 'FMA', country: 'Argentina', role: 'Attack aircraft and light bomber', mark: 'I.Ae. 24', flew: '4 July 1946', built: 'About 100', crew: '2',
    engine: 'Two Pratt & Whitney R-1830 Twin Wasp 14-cylinder radials, 1,050 hp each', kmh: 440, span: 16.3, wiki: 'I.Ae._24_Calquin',
    story: [
      'The name means Royal Eagle in the language of the Mapuche. It was the first aircraft with two engines to be designed and built in Argentina, and it was modelled on the Mosquito: a crew of two side by side, and a body and wings of wood, from Argentine forests.',
      'It should have had the Mosquito’s Merlin engines too, but there were not enough of them. With American radials it was a good deal slower, and it could stall without warning. Test pilots called it unstable in all three axes. About fifty people died in accidents with it. Those who treated it with care kept it in service until the end of the 1950s.',
    ],
    facts: ['It took over from the Northrop A-17.', 'The first ones had four heavy machine guns in the nose. Some later ones had four cannon.', 'Under the wings it could carry twelve rockets.', 'One was built with Merlins after all, the I.Ae. 28. By then the Ñancú was on its way.'],
  },
  pampa: {
    maker: 'FMA', country: 'Argentina', role: 'Jet trainer and light attack aircraft', mark: 'IA 63', flew: '6 October 1984', built: 'About 40', crew: '2',
    engine: 'Garrett TFE731 turbofan, 1,590 kg of thrust', kmh: 819, span: 9.69, wiki: 'FMA_IA-63_Pampa',
    story: [
      'Argentina needed something to follow its old French trainers, and began work in 1978 together with Dornier in Germany. The result looks like a small Alpha Jet, with one engine where that has two, and straight wings where that has swept ones.',
      'It has trained the pilots of the Argentine Air Force at Mendoza, at the foot of the Andes, since the end of the 1980s. Building it has been a slow business: when money ran short the line stopped, and then years later it began again, with a better engine and new electronics.',
    ],
    facts: ['It is named after the grassy plains of Argentina.', 'In the 1990s Vought offered a version to the United States Air Force, called the Pampa 2000. The T-6 Texan II won.', 'The air intakes are made of carbon fibre.', 'The student sits in front and the instructor behind, under one large canopy that opens in one piece.'],
  },
  ia38: {
    maker: 'DINFIA', country: 'Argentina', role: 'Experimental flying-wing freighter', mark: 'I.Ae. 38', flew: '9 December 1960', built: '1', crew: '2',
    engine: 'Four I.Ae. 16 El Gaucho 9-cylinder radials, 450 hp each', kmh: 252, pace: 'Estimated speed', span: 32, wiki: 'FMA_I.Ae_38',
    story: [
      'The oranges grew in the west, the people who ate them lived in Buenos Aires, and there was no good road or railway between. In 1950 Argentina asked for an aircraft to carry them. Reimar Horten, who had built jet flying wings in Germany with his brother, offered a flying wing with a short fat body for six tonnes of fruit.',
      'The work was slow, a revolution in 1955 made it slower, and it did not fly until December 1960. The engines it was designed for were never delivered, so it had four with little more than half the power. They ran too hot, and it was hard to control. After four flights it was all over.',
    ],
    facts: ['The door at the back could be opened in flight, so that loads could be dropped.', 'The four propellers are behind the wing, and push.', 'It has no tail. The fins stand near the wingtips.', 'It ended up on show at a school, until a fire destroyed it. People suspected arson.', 'The model follows three photographs. None shows any lettering or colours, so it is plain metal here.'],
  },
  bombi: {
    maker: 'FMA', country: 'Argentina', role: 'Bomber', mark: 'AeMB.1', flew: 'Mid-1930s', built: '15', crew: '3',
    engine: 'Wright R-1820-F3 Cyclone 9-cylinder radial, 715 hp', kmh: 285, span: 17.2, wiki: 'FMA_AeMB.2',
    story: [
      'The government factory at Córdoba had been building foreign types since 1927. This was one of the first warplanes of its own: a clean monoplane with no wires or struts, when many air forces still flew biplanes. Its wheels were fixed, and covered with long fairings that everybody called trousers.',
      'This is the first version, the AeMB.1, with a glass gun turret on its back. The turret made the aircraft unsteady, so it was left off the AeMB.2 that followed. Fifteen served from 1936 to 1945. Two were lost in accidents.',
    ],
    facts: ['It carried 400 kilos of bombs.', 'Its fixed machine gun was a Danish Madsen.', 'The speed and power given here are those of the AeMB.2.', 'The Calquín was built in the same way, ten years later.', 'The shape follows a black and white photograph. The colours of the rudder are a guess.'],
  },
  dl22: {
    maker: 'FMA', country: 'Argentina', role: 'Advanced trainer', mark: 'I.Ae. 22 DL', flew: '8 August 1944', built: 'About 200', crew: '2',
    engine: 'I.Ae. 16 El Gaucho 9-cylinder radial, 450 hp', kmh: 290, span: 12.6, wiki: 'I.Ae._22_DL',
    story: [
      'Argentina flew American trainers from the family of the Texan. During the war it fell out with the United States, and no more would come. The engineers tried to copy the structure and found it too difficult to make. So they began again, with an aircraft of the same shape made of the materials they had: mostly wood.',
      'Even the engine was Argentine. It was called El Gaucho, after the cowboys of the plains. About 200 were built, and the air force and the navy learnt to fly in them. With two machine guns, a few small bombs or six rockets it could train gunners as well.',
    ],
    facts: ['One is on show in the National Museum of Aeronautics in the colours you see here, with the number E.a.-701.', 'A version with a British engine was called the 22-C.', 'Student and instructor sit one behind the other under the long glass canopy.', 'The sun on the rudder is the Sun of May, from the flag of Argentina.'],
  },
  huanquero: {
    maker: 'DINFIA', country: 'Argentina', role: 'Trainer, transport and light bomber', mark: 'IA 35, A-307', flew: '21 September 1953', built: 'Fewer than 50', crew: '4, and 4 pupils',
    engine: 'Two I.Ae. 19R El Indio 9-cylinder radials, 620 hp each', kmh: 362, span: 19.6, wiki: 'DINFIA_IA_35',
    story: [
      'Kurt Tank had designed the Fw 190, and in Argentina the Pulqui II. His next aircraft for the factory at Córdoba was a plain one, meant to do everything: teach navigators, drop practice bombs, carry seven passengers, or four stretchers, or a camera for making maps.',
      'A hundred were ordered. The first of them flew in March 1957, and production ended in the 1960s with less than half of them built. But it had a long afterlife. With turboprops it became the Guaraní, and that flew until 2007.',
    ],
    facts: ['The tailplane is held up high with a fin at each end.', 'The engine is called El Indio. The smaller one in the I.Ae. 22 is El Gaucho.', 'One version for ten passengers was called the Pandora.', 'The one you fly here is A-316 of the 2nd Air Brigade, copied from a colour photograph taken in 1970. It is now in the national aeronautical museum.'],
  },
  guarani: {
    maker: 'FMA', country: 'Argentina', role: 'Utility transport', mark: 'IA 50 Guaraní II', flew: '26 April 1963', built: '35', crew: '2, and 15 passengers',
    engine: 'Two Turbomeca Bastan VIA turboprops, 930 hp each', kmh: 500, span: 19.53, wiki: 'FMA_IA_50_Guaraní_II',
    story: [
      'By 1960 the Huanquero was going out of date, so the factory gave it a new body and French turboprops. Only a fifth of the old aircraft was left. The first one still had two fins. The second try, in 1963, had a single swept one, and that was the Guaraní II.',
      'The prototype was shown at the Paris Air Show in 1965 and then tested in France for 200 hours. In February 1966 it was flown home: the first aircraft built in Latin America to cross the Atlantic. The air force, the navy, the police and several provinces used it for forty years.',
    ],
    facts: ['The last one to fly retired on 7 January 2007. Its last journey was to the museum.', 'The body is nearly square when you cut through it, not round.', 'The Guaraní are a people of Argentina, Paraguay and Brazil. Their language is still spoken by millions.', 'The black nose and the black edges are there on the real ones too.'],
  },
  boyero: {
    maker: 'FMA', country: 'Argentina', role: 'Light aircraft', mark: 'FMA 20 El Boyero', flew: '2 November 1940', built: '130', crew: '2',
    engine: 'Continental A65 flat-four, 65 hp', kmh: 167, span: 11.5, wiki: 'FMA_I.Ae.20_El_Boyero',
    story: [
      'El Boyero is the man who drives the oxen. The factory at Córdoba designed it for the flying clubs of Argentina, which needed something to teach on. Work began in 1939. Instructor and pupil sit side by side, and each has a full set of controls.',
      'The factory was busy with military work and sold the rights, but then the war came, and there was nothing to build it with. At last a firm called Petrolini began to deliver them in 1949. The government had ordered 160. Materials ran out again, and in 1951 it stopped at 130.',
    ],
    facts: ['The clubs flew them, and so did the army, the air force and the border guards.', 'The first one had only 50 horsepower.', 'The frame is steel tube covered with fabric. The wing has spruce spars and metal ribs.', 'LV-ZGP is a real one, red with yellow struts.'],
  },
  microplano: {
    maker: 'TNCA', country: 'Mexico', role: 'Fighter', mark: 'Serie C Microplano', flew: 'About 1918', built: 'Not known', crew: '1',
    engine: 'Hispano-Suiza V-8, 150 hp', kmh: 220, span: 8, wiki: 'TNCA_Series_C',
    story: [
      'While Europe was at war and Mexico was not on good terms with the United States, there was nobody to buy aircraft from. So the National Aeronautical Workshops in Mexico City made their own. In 1917 they also bought the right to build the Hispano-Suiza engine, the one in the SPAD.',
      'The Microplano was a fighter designed round it: a small biplane with square wingtips and one pair of struts on each side. The upper wing has a piece cut out so that the pilot can see. It is said to have reached somewhere between 190 and 220 km/h, which was as fast as the best in Europe.',
    ],
    facts: ['The rudder is a circle, and the whole of it turns. There is no fin.', 'The propeller is an Anáhuac, designed and made in Mexico.', 'The body is a flat-sided box that gets very thin behind the pilot.', 'The number 31 on the rudder is on the real one, in the photograph that survives.'],
  },
  parasol: {
    maker: 'TNCA', country: 'Mexico', role: 'Reconnaissance aircraft and bomber', mark: 'Serie H', flew: '1916', built: '13', crew: '2',
    engine: 'TNCA Aztatl 6-cylinder radial, 60 hp', kmh: 120, pace: 'Cruising speed', span: 11.7, wiki: 'TNCA_Serie_H',
    story: [
      'This was one of the first types from the Mexican national workshops. Nobody hid where the idea came from: it is very like the Morane-Saulnier L of France, with one wing above the body on a cage of tubes. The Mexican engineers built the body of metal tube, and the engine and propeller were their own.',
      'It was meant for finding out how things work, so that the next ones would be better. It carried an observer, who could aim a Rexer machine gun out over the side, and six bombs under the body. The bombs were called Chapultepec, like the famous hill in Mexico City.',
    ],
    facts: ['Parasol is the name for any aircraft with its one wing above the body, like a sunshade.', 'The engine, the Aztatl, was made in the same workshops.', 'One is left. It is in the museum of military aviation at Santa Lucía, north of Mexico City.', 'Each of the bombs weighed twelve pounds, or about five and a half kilos.'],
  },
  sonora: {
    maker: 'TNCA', country: 'Mexico', role: 'Monoplane for two', mark: 'Serie E, 2-E-98', flew: '2 March 1922', built: '1, and 6 of its relatives', crew: '2',
    engine: 'Le Rhône 9J 9-cylinder rotary, 110 hp', kmh: 125, span: 8.1, wiki: 'TNCA_Serie_E',
    story: [
      'Ángel Lascurain and Antonio Sea gave it one low wing with no struts and no wires, at a time when almost everything else was a biplane tied together with string. It flew on 2 March 1922, and it flew better than anyone had expected. An American adviser decided that it was of no military use, so there was only ever one.',
      'It started a family. The Tololoche of 1923 had its wing on top, 160 horsepower and two machine guns. The bigger Quetzalcóatl followed, and four of those flew over the rebellion that broke out that December. Last came the México, with two seats side by side.',
    ],
    facts: ['A tololoche is the double bass of a Mexican band. The aircraft of that name was all wood too.', 'It flew with the air force until 1925 and was then sold.', 'By the tail it says LEVÁNTESE AQUÍ: lift here.', 'Both designers went on. Lascurain built the Aura, and Sea the Teziutlán: both are in this hangar.'],
  },
  qed: {
    maker: 'Granville Brothers', country: 'United States', role: 'Racer and record-breaker', mark: 'Gee Bee R-6H', flew: '1934', built: '1', crew: '1, and a passenger',
    engine: 'Pratt & Whitney Hornet 9-cylinder radial, 675 hp', kmh: 475, span: 10.44, wiki: 'Granville_Gee_Bee_R-6',
    story: [
      'The Granville brothers had built the wild Gee Bee racers. This was the last and largest, made for Jacqueline Cochran to fly from England to Australia in 1934. They named it Q.E.D., "it is proven". It proved to be unlucky: in race after race something broke, and it never finished one.',
      'In 1938 Francisco Sarabia bought it, painted it white with a red stripe and called it Conquistador del Cielo, conqueror of the sky. On 24 May 1939 he flew from Mexico City to New York without a stop in 10 hours and 47 minutes, a record. Two weeks later, as he took off from Washington for home, an oily rag was sucked into the engine. It fell into the Potomac, and he was killed.',
    ],
    facts: ['It was Sarabia’s family who watched that take-off.', 'The wreck was brought back to Mexico and restored. It has a museum of its own in Ciudad Lerdo, in the state of Durango.', 'In 2000 Mexico put pilot and aircraft on a postage stamp.', 'It is three metres longer than the famous barrel-shaped R-1.'],
  },
  aura: {
    maker: 'Lascurain', country: 'Mexico', role: 'Regional airliner prototype', mark: 'XB-ZEU', flew: '1957', built: '1', crew: '2, and 12 to 14 passengers',
    engine: 'Two Jacobs R-755 7-cylinder radials, 245 hp each', kmh: 220, span: 20.8, wiki: 'Lascurain_Aura',
    story: [
      'Many towns in the mountains of Mexico had no road, only a short strip of earth. Foreign airliners were too expensive and needed too much room. Ángel Lascurain, who had been designing aircraft since the days of the Sonora, wanted to build one that could climb steeply, land slowly and be mended anywhere.',
      'He took the turkey vulture as his model, a bird he loved to watch, and gave the aircraft its Spanish name. It was the largest ever designed and built in Mexico. On 24 December 1957 it took off from Mexico City for a test, and both engines stopped. Lascurain and the pilot, Carlos Castillo Segura, were killed.',
    ],
    facts: ['The passengers sat in two rows of six. With the washroom left out there was space for fourteen.', 'The wing beams run right through the body, to protect the people in it if something went wrong.', 'Between the engines and the body there are lockers in the wing for the luggage.', 'The shape follows two old photographs. One is black and white and the other was coloured by hand, so the very dark blue is a guess. A small fuel tank sits at each wingtip.'],
  },
  pegasus: {
    maker: 'Oaxaca Aerospace', country: 'Mexico', role: 'Trainer prototype', mark: 'PE-210A', flew: '2015, when it was first shown', built: '1', crew: '2',
    engine: 'Lycoming AEIO-390 flat-four, 210 hp', kmh: 410, span: 8.9, wiki: 'Oaxaca_PE-210A_Pegasus',
    story: [
      'Oaxaca, in the south of Mexico, is known for its old temples and its cooking. In 2011 a small company there set out to make something else: a trainer for two that would be fast, agile and not expensive.',
      'It is laid out back to front. The small wings on the nose, the canards, do the work of a tailplane, and the engine at the back pushes. So there is nothing in front of the pilots but the view. It was tested on the ground in 2013 and shown to the public at the Mexican air fair of 2015.',
    ],
    facts: ['The back seat is higher than the front one, so the instructor can see over the student’s head.', 'The engine is built to run upside down.', 'The very first aeroplane, by the Wright brothers, had its elevator in front as well.', 'The tips of the wings turn up into little fins.'],
  },
  teziutlan: {
    maker: 'Talleres Generales de Aeronáutica Militar', country: 'Mexico', role: 'Trainer', mark: 'Sea Teziutlán', flew: '24 February 1942', built: '6', crew: '2',
    engine: 'Lycoming O-290 flat-four, 125 hp', kmh: 175, span: 11.66, wiki: 'Sea_Teziutlán',
    story: [
      'Teziutlán is a town in the mountains of Puebla. Sea is not the sea, but Antonio Sea, the engineer who had helped to design the Sonora twenty years before. General Roberto Fierro, a famous long-distance pilot, commanded the air force and found the money to have his trainer built there.',
      'It flew in February 1942 and did what was asked of it, and the government ordered fifty. Then the air force got a new commander, who worked out that it was cheaper to buy Fairchild trainers from the United States. Six had been finished. They went to the training squadrons.',
    ],
    facts: ['Apart from the engine, 95 percent of it was made in Mexico.', 'Three months after its first flight Mexico entered the Second World War.', 'Student and instructor sit in two open cockpits, one behind the other.', 'The blue, the yellow and the lettering follow a colour picture of the aircraft. No photograph from the 1940s was found to check them against.'],
  },
  tauro: {
    maker: 'Fábrica de Aviones Anahuac', country: 'Mexico', role: 'Crop duster', mark: 'Tauro 300', flew: '3 December 1968', built: '12', crew: '1',
    engine: 'Jacobs R-755 7-cylinder radial, 300 hp', kmh: 193, span: 11.44, wiki: 'Anahuac_Tauro',
    story: [
      'Tauro is the bull. A small factory built it for the farms of Mexico, at the end of the 1960s and in the 1970s. It carries 870 litres of spray, or 800 kilos of powder. It can fly as slowly as 70 km/h, and 350 metres of field are enough for it to take off.',
      'On 8 August 1969 it became the first type of aircraft ever to be certified by the authorities of Mexico. That means they had tested everything about it, and it could be sold. Eight were made with 300 horsepower, and then four with a turbocharger and 350.',
    ],
    facts: ['Anáhuac is the old Aztec name for the valley of Mexico, and also the name of the propeller of the TNCA Serie A.', 'The spray comes out of the bars behind the wing.', 'The wing is the same width from end to end, which makes it simple to build and to mend.', 'The shape and the pattern of the paint follow a black and white photograph. The yellow and the green are a guess.'],
  },
  tonatiuh: {
    maker: 'Mexican Navy', country: 'Mexico', role: 'Trainer and patrol aircraft', mark: 'MX-1', flew: '1 June 1980', built: '8', crew: '2',
    engine: 'Lycoming O-320 flat-four, 160 hp', kmh: 195, span: 10, wiki: 'DGRCN_Tonatiuh_MX-1',
    story: [
      'In 1977 some engineers from the National Polytechnic rebuilt an old Piper Super Cub. When it was finished they talked it over, and decided that it would be better to design an aircraft of their own. The Navy liked the idea, and gave them its workshop at the airport of Mexico City.',
      'It cost two million pesos, about 80,000 dollars, and even the tools had to be made first. It flew low along the sea front of Veracruz on 1 June 1980, Navy Day, in company with Bonanzas and Albatrosses. The Navy took six of the eight that were built, and used them for training, observation and reconnaissance until 2006.',
    ],
    facts: ['Tonatiuh is the Aztec god of the sun.', 'It was a third cheaper than the Super Cub that had started it all.', 'The wing comes from a Mexican crop duster, the Bárcenas B-01.', 'The model follows two colour photographs: a blue stripe, a black strip in front of the pilot and the anchor of the Navy.'],
  },
  halcon: {
    maker: 'Horizontec', country: 'Mexico', role: 'Light sport aircraft', mark: 'Halcón II', flew: '30 September 2017', built: 'A few', crew: '2',
    engine: 'Rotax 915 iS turbocharged flat-four, 141 hp', kmh: 252, pace: 'Cruising speed', span: 9.4, wiki: 'Horizontec_Halcón',
    story: [
      'Giovani Angelucci thought of it in Italy, moved to Mexico and founded a company there in 2014. The university of aeronautics in Querétaro helped to develop it, and the government gave some of the money. The first one, in wood and glass fibre, flew in September 2017.',
      'The second version is made of composites and has 41 horsepower more. In September 2025 the Mexican authorities approved it for sale. It is meant for watching over land and coasts, for research, for air shows, and for people who simply like to fly.',
    ],
    facts: ['Halcón is the falcon.', 'Two people sit side by side, and the wheels are fixed, with slippers on.', 'XB-AKR, the one with the red swirl, was shown in Florida in 2024.', 'It weighs no more than 600 kilos with people and fuel, which is the limit for a light sport aircraft.'],
  },
  supercub: {
    maker: 'Piper', country: 'United States', role: 'Bush aircraft', mark: 'PA-18-150', flew: '1949', built: '10,326', crew: '2',
    engine: 'Lycoming O-320 flat-four, 150 hp', kmh: 209, span: 10.73, wiki: 'Piper_PA-18_Super_Cub',
    story: [
      'It is a J-3 Cub grown up: the same steel tubes under the same fabric, but with an electrical system, flaps, and an engine of up to 150 horsepower. That made it a very different thing to fly. With the big engine it can be in the air after about sixty metres.',
      'Pilots who work where there are no roads have loved it ever since. They put it on floats, on skis, and on soft balloon tyres that roll over boulders. It has been changed so much, by so many people, that one exactly as it left the factory is a rare sight. It was made for close to forty years.',
    ],
    facts: ['The first ones were going to have four main wheels, two behind each other on each side. In the end they had two.', 'The army of the United States bought 838 of an early version, the L-18.', 'Gliders and advertising banners all over the world are pulled into the air by Super Cubs.', 'A biplane version was tried, for airfields high in the mountains.'],
  },
  pawnee: {
    maker: 'Piper', country: 'United States', role: 'Crop duster', mark: 'PA-25-235', flew: 'November 1954, as the AG-3', built: '5,167', crew: '1',
    engine: 'Lycoming O-540 flat-six, 235 hp', kmh: 180, span: 11.02, wiki: 'Piper_PA-25_Pawnee',
    story: [
      'Farmers used to spray their fields from old military biplanes. Fred Weick, an engineer at a university in Texas, thought about what such an aircraft ought to be, and Piper paid for it to be built from as many Cub parts as possible. The pilot sits high up, to see, and the tank for the chemicals is in front of the cockpit.',
      'From 1959 to 1981 more than five thousand were made. Then the drawings, tools and rights were sold to Argentina, where a company went on with it. Many of those that no longer spray have a second career at gliding clubs.',
    ],
    facts: ['A mechanic could travel to a far-off field on a folding seat inside the empty hopper.', 'It can carry 570 litres of spray, or 540 kilos of powder.', 'The last one left the factory on 22 March 1981.', 'In Australia some have been given car engines, which are cheaper to run, to tow gliders.'],
  },
  comanche: {
    maker: 'Piper', country: 'United States', role: 'Tourer and record-breaker', mark: 'PA-24-250', flew: '24 May 1956', built: '4,857', crew: '1, and 3 passengers',
    engine: 'Lycoming O-540 flat-six, 250 hp', kmh: 314, span: 10.97, wiki: 'Piper_PA-24_Comanche',
    story: [
      'Piper’s first modern single: all metal, with wheels that fold away and a tailplane that moves in one piece. In June 1959 Max Conrad took the seats out of one, filled the cabin with fuel tanks, and flew alone from Casablanca in Morocco to Los Angeles without landing. It is 12,340 kilometres.',
      'In November of that year he did it again in the version with only 180 horsepower, and got as far as El Paso in Texas, 11,211 kilometres, in 56 hours. In June 1972 a hurricane flooded the factory in Pennsylvania and wrecked the tools. Piper decided not to make new ones, and that was the end of the Comanche.',
    ],
    facts: ['His record in the lighter class has never been beaten.', 'The Comanche of the flight to Los Angeles is in a museum at Liberal, Kansas.', 'Fred Lasby flew round the world in one in 1994. He was 82.', 'One, flown by Sheila Scott, set ninety records.'],
  },
  navajo: {
    maker: 'Piper', country: 'United States', role: 'Commuter aircraft', mark: 'PA-31-310', flew: '30 September 1964', built: '3,942', crew: '1 or 2, and up to 7 passengers',
    engine: 'Two Lycoming TIO-540 turbocharged flat-sixes, 310 hp each', kmh: 420, span: 12.4, wiki: 'Piper_PA-31_Navajo',
    story: [
      'William Piper, who had founded the company, asked for something bigger than anything it had made: a twin for six to eight people. The project was called Inca. It looked like a Twin Comanche drawn on a larger sheet of paper, and it went into service in 1967 under the name Navajo.',
      'Small airlines bought it to bring people from country towns to the big airports, and freight companies bought it because it was tough. A longer one, the Chieftain, held ten. With turbines it became the Cheyenne. Brazil built it as well.',
    ],
    facts: ['The nacelles, with their two round mouths, are called tiger shark cowlings.', 'The Chieftain’s propellers turn in opposite directions.', 'Later ones have lockers for luggage in the back of each nacelle.', 'A flood at the factory in 1972 delayed the Chieftain by months.'],
  },
  seneca: {
    maker: 'Piper', country: 'United States', role: 'Light twin', mark: 'PA-34-220T', flew: '25 April 1967', built: '5,037', crew: '1, and up to 6 passengers',
    engine: 'Two Continental TSIO-360 turbocharged flat-sixes, 220 hp each', kmh: 378, span: 11.86, wiki: 'Piper_PA-34_Seneca',
    story: [
      'Piper took a Cherokee Six, which has one engine in the nose, and put another on each wing. So the first prototype flew with three. Then they took the one in the nose off, and that was the Seneca.',
      'The two propellers turn in opposite directions. In most twins one engine is more important than the other, and if that one stops things get difficult. In a Seneca it does not matter which. It is a good aeroplane to learn on for that reason, and thousands of airline pilots have flown their first hours with two engines in one. It was made until 2019.',
    ],
    facts: ['Embraer built it in Brazil under the name EMB-810.', 'The first model was too heavy on the controls. The second, in 1975, put that right.', 'In the Seneca II the seats in the middle face backwards, like in a railway carriage.', 'The wing is the same plain plank as that of the Cherokee, only longer.'],
  },
  malibu: {
    maker: 'Piper', country: 'United States', role: 'Pressurised tourer', mark: 'PA-46', flew: '30 November 1979', built: 'About 1,000', crew: '1, and 5 passengers',
    engine: 'Continental TSIO-520 turbocharged flat-six, 310 hp', kmh: 394, pace: 'Cruising speed', span: 13.1, wiki: 'Piper_PA-46',
    story: [
      'Airliners fly high because the air is thin up there and the weather stays below. But the cabin has to be pumped up, and that was thought too much trouble for a small aeroplane. The Malibu does it with one piston engine, for six people. Its wings are long and narrow, like those of a glider.',
      'It has been in production since 1983, longer than any other of its kind. There are turbine versions now, up to the M700 Fury of 2024. The piston one, the M350, is the only pressurised piston aircraft that is still being made.',
    ],
    facts: ['In January 1989 Steve Stout flew his own Malibu from Chicago to Toronto at 707 km/h. He had chosen a day with a very strong wind behind him.', 'The speed on the left is that of today’s M350.', 'The first ones could fly 2,870 kilometres.', 'In 1988 the engine was changed for a stronger one, and the name for Malibu Mirage.'],
  },
  aztec: {
    maker: 'Piper', country: 'United States', role: 'Light twin', mark: 'PA-23-250', flew: '2 March 1952', built: '6,976, with the Apache', crew: '1, and 5 passengers',
    engine: 'Two Lycoming IO-540 flat-sixes, 250 hp each', kmh: 346, span: 11.34, wiki: 'Piper_PA-23',
    story: [
      'Piper bought the Stinson company, and in a drawer there was a design for a small twin. It had two fins, and it flew badly. With one fin and more power it became the Apache of 1954, the first Piper with two engines, and the start of a long line of them with the names of American peoples.',
      'In 1959 it got a swept fin and 250 horsepower on each side, and was called the Aztec. It is not fast and not elegant, but it has a big cabin and a thick wing that lifts almost anything. The American navy took twenty.',
    ],
    facts: ['The wing has the same shape in section as that of the Super Cub.', 'One was built with a pressurised cabin. It did not work well, and the only one is now in a museum in Lock Haven.', 'The Apache could carry four people, the Aztec six.', 'The longer nose came in 1961.'],
  },
  tomahawk: {
    maker: 'Piper', country: 'United States', role: 'Trainer', mark: 'PA-38-112', flew: '1977, when it was introduced', built: '2,484', crew: '2',
    engine: 'Lycoming O-235 flat-four, 112 hp', kmh: 203, span: 10.36, wiki: 'Piper_PA-38_Tomahawk',
    story: [
      'Before drawing a line, Piper asked about ten thousand flying instructors what they would like in a trainer. They wanted a good view, room for two, and controls that felt like those of a bigger aircraft. And many wanted one that would really spin, because other trainers came out of a spin by themselves and taught nobody anything.',
      'They got all of that. But the new wing was so good at spinning that some pilots could not stop it. Strips had to be fitted to the front of the wing to warn them earlier. It was built for only five years, and many people who learned in it are still fond of it.',
    ],
    facts: ['The wing section was designed at NASA by Richard Whitcomb.', 'The tailplane is on top of the fin, out of the wind from the propeller. At low speed you have to pull harder.', 'The engine can be taken out without taking off the propeller.', 'The doors open forwards, like those of an old car.'],
  },
  cheyenne: {
    maker: 'Piper', country: 'United States', role: 'Business turboprop', mark: 'PA-42-1000 Cheyenne 400', flew: '18 May 1979', built: '192, of which 43 with 1,000 hp', crew: '1 or 2, and up to 9 passengers',
    engine: 'Two Garrett TPE331 turboprops, 1,000 hp each', kmh: 650, span: 14.53, wiki: 'Piper_PA-42_Cheyenne',
    story: [
      'Cessna had a small jet, and Piper did not want to pay for one. So it took its largest turboprop and gave each side a thousand horsepower. The propellers are 2.7 metres across, and between their tips and the ground there are twenty centimetres.',
      'It was faster than the small jet on most journeys, and used a third less fuel. On 16 April 1985 Chuck Yeager, who had been the first man to fly faster than sound, took off in one in Oregon and climbed to 3,000 metres in 1 minute and 48 seconds, and to 12,000 in under twelve minutes.',
    ],
    facts: ['At 650 km/h it is one of the fastest civil turboprops ever sold.', 'Yeager set records in it from New York to Paris as well.', 'It is a Navajo, made longer, with turbines and with its tailplane moved to the top.', 'The flying school of Alitalia, the Italian airline, used the version before this one.'],
  },
  enforcer: {
    maker: 'Piper', country: 'United States', role: 'Light attack prototype', mark: 'PA-48', flew: '1971; the PA-48 in 1983', built: '4', crew: '1',
    engine: 'Lycoming T55 turboprop, 2,445 hp', kmh: 555, span: 12.6, wiki: 'Piper_PA-48_Enforcer',
    story: [
      'David Lindsay had a company that rebuilt old Mustangs. He was convinced that the Air Force needed a simple, tough aircraft to help soldiers on the ground, and that a Mustang with a turbine would do it. He sold the idea to Piper, who built two in 1971. The pilots who tested them liked them. The Air Force did not want them.',
      'He did not give up. For eight years he and Piper talked to Congress, until it voted twelve million dollars for two more. Under the skin they had less than a tenth of the Mustang left. They flew well in 1983 and 1984. The Air Force said no again.',
    ],
    facts: ['The Air Force never gave it a number of its own, so it flew with a civil registration on the fin.', 'The exhaust comes out on the left side only.', 'One of the two later ones is at Edwards Air Force Base, and the other in Tucson.', 'The Mustang of 1944 was faster, but it could not carry nearly as much.'],
  },
  birddog: {
    maker: 'Cessna', country: 'United States', role: 'Observation aircraft', mark: 'O-1E', flew: '14 December 1949', built: '3,431', crew: '2',
    engine: 'Continental O-470 flat-six, 213 hp', kmh: 185, span: 10.97, wiki: 'Cessna_O-1_Bird_Dog',
    story: [
      'Somebody has to find the enemy and tell the guns where to aim. In Korea and in Vietnam it was often two people in one of these, going round and round slowly over the trees. Cessna took its 170, made it narrower, cut the back away and put in glass wherever there was room. The staff held a competition for the name.',
      'In Vietnam the pilots marked targets with rockets that gave off white smoke, and jets came down and bombed the smoke. It was dangerous work: 469 were lost. In February 1967 Captain Hilliard Wilbanks ran out of rockets while an enemy attack was still coming on. He went on with a rifle from the side window, and was killed. He received the Medal of Honor.',
    ],
    facts: ['On 29 April 1975 Major Bung-Ly put his wife and five children into a two-seater, found the aircraft carrier Midway out at sea, and landed on it.', 'That Bird Dog is in the naval aviation museum at Pensacola, Florida.', 'It was the first aircraft all of metal that the US Army ordered after it was separated from the Air Force.', 'There are windows in the wing, above the pilot’s head.'],
  },
  a37: {
    maker: 'Cessna', country: 'United States', role: 'Light attack aircraft', mark: 'A-37B', flew: 'October 1964', built: '577', crew: '2',
    engine: 'Two General Electric J85 turbojets, 1,290 kg of thrust each', kmh: 816, span: 10.93, wiki: 'Cessna_A-37_Dragonfly',
    story: [
      'It began as the T-37, the small jet in which American pilots learned to fly, and whose engines screamed so much that they called it the Tweet. For Vietnam it got engines twice as strong, larger tanks on the wingtips and eight pylons, and in the end weighed twice as much.',
      'Twenty-five went to try it out in 1967. They flew thousands of missions and not one was shot down. By the end of the war it was 160,000, and 22 American ones had been lost in combat. It was accurate, and easy to keep in order. South Vietnam received more than two hundred. Later it served for many years in Latin America.',
    ],
    facts: ['Its pilots called it the Super Tweet.', 'The pipe on the nose is for taking on fuel in flight.', 'To stay up longer, crews were allowed to switch one engine off.', 'The Minigun is hidden in the nose. Some pilots said it spoiled their view.'],
  },
  skymaster: {
    maker: 'Cessna', country: 'United States', role: 'Observation aircraft', mark: 'O-2A', flew: '28 February 1961', built: '2,993, of which 513 for the military', crew: '2',
    engine: 'Two Continental IO-360 flat-sixes, 210 hp each', kmh: 320, span: 11.6, wiki: 'Cessna_Skymaster',
    story: [
      'If a normal twin loses an engine, the other one tries to turn it round. So Cessna put one engine in the nose and the other behind the cabin, pulling and pushing along the same line. If one stops, you go on straight ahead. The tail had to be hung on two booms, to leave room for the propeller.',
      'The Air Force bought it to replace the Bird Dog in Vietnam, because two engines are safer than one over the jungle. It carried rockets with white smoke to mark targets. Some had loudspeakers and dropped leaflets. Afterwards many of them went to California, to lead aircraft that fight forest fires.',
    ],
    facts: ['It has a sound all of its own, because the rear propeller cuts through the air that the front one has stirred up.', 'Pilots call it the Mixmaster.', 'You may not take off with only one engine running. The rear one can stop on a hot day, and people have not noticed.', 'In the 1990s a group of Cuban exiles searched the sea with Skymasters, for people on rafts.'],
  },
  c150: {
    maker: 'Cessna', country: 'United States', role: 'Trainer', mark: '150M', flew: '12 September 1957', built: '23,839', crew: '2',
    engine: 'Continental O-200 flat-four, 100 hp', kmh: 202, span: 10.11, wiki: 'Cessna_150',
    story: [
      'After the war many people wanted to learn to fly, and then they stopped wanting to. Cessna waited, and in 1958 brought out a new two-seater with a wheel under the nose, which made it much easier to land. It came at the right moment.',
      'Flying schools bought it by the thousand. With 23,839 built it is fifth on the list of the most-produced aircraft of all time. In 1977 the 152 took its place, with a slightly different engine. If you ask pilots what they first flew alone in, a good many will say one of these two.',
    ],
    facts: ['There is an aerobatic version, the Aerobat. The factory painted it with a chequerboard.', '1,764 were built in France, by Reims.', 'Forty-seven were put together in Argentina.', 'The first ones had a straight fin and no window at the back.'],
  },
  citation: {
    maker: 'Cessna', country: 'United States', role: 'Business jet', mark: '500', flew: '15 September 1969', built: '689', crew: '1 or 2, and 5 passengers',
    engine: 'Two Pratt & Whitney Canada JT15D turbofans, 1,000 kg of thrust each', kmh: 661, pace: 'Cruising speed', span: 14.35, wiki: 'Cessna_Citation_I',
    story: [
      'A Learjet was as fast as an airliner, and difficult: you needed two trained pilots and a long runway. Cessna thought of its old customers, people who flew their own twins, and made them a jet they could manage. The wings are not swept at all, and the engines are quiet. It was announced as the Fanjet 500.',
      'It was a good deal slower than its rivals. The Learjet salesmen laughed at it, and called it the Nearjet, in danger of bird strikes from the rear. But it could land on small airfields and was simple to fly. Nearly seven hundred were sold, and the family that came from it is one of the largest in business flying.',
    ],
    facts: ['Citation was a famous racehorse. People made it Slowtation.', 'From 1977 one pilot alone was allowed to fly it.', 'The tailplane tilts up at the ends, to stay out of the jet exhaust.', 'In 1969 Cessna had never sold a civil jet before.'],
  },
  citationx: {
    maker: 'Cessna', country: 'United States', role: 'Business jet', mark: '750', flew: '21 December 1993', built: '339', crew: '2, and up to 12 passengers',
    engine: 'Two Rolls-Royce AE 3007 turbofans, 3,190 kg of thrust each', kmh: 976, pace: 'Cruising speed', span: 19.39, wiki: 'Cessna_Citation_X',
    story: [
      'Cessna was tired of the jokes about slow Citations. So in 1990 it announced one that would be faster than everything else. The wing is swept back by 37 degrees, and the engines are so big that from the front you see little but them. It can fly at more than nine tenths of the speed of sound.',
      'The first one went to Arnold Palmer, the golfer, in the summer of 1996. The next year he took it round a course of 5,000 kilometres at 876 km/h, which was a record. Its designers were given the Collier Trophy, the highest prize in American aviation. The last one was made in 2018.',
    ],
    facts: ['X is the Roman ten: say Citation Ten.', 'It takes 24 minutes to climb to 14,300 metres.', 'It flies as high as 15,500 metres, well above the airliners.', 'The new engine was first tried on an older Citation, with a small one on the other side.'],
  },
  c195: {
    maker: 'Cessna', country: 'United States', role: 'Business aircraft', mark: '195', flew: '1945', built: '1,180, with the 190', crew: '1, and 4 passengers',
    engine: 'Jacobs R-755 7-cylinder radial, 300 hp', kmh: 286, span: 11.02, wiki: 'Cessna_195',
    story: [
      'It was the first Cessna made entirely of aluminium, and the last one with a round engine. The engine is more than a metre across, so the rest had to be large too, and there is plenty of room inside. The wing holds itself up without any struts.',
      'In 1947 it cost 12,750 dollars, when a small Cessna for two cost 3,495. So it was sold to companies, and called the Businessliner. The military took 83 as the LC-126, and put some of them on skis. More than five hundred were still registered in America seventy years later.',
    ],
    facts: ['It burns so much oil that the tank for it holds nineteen litres.', 'Some have wheels that swivel, so that it can land with its nose pointing into a side wind.', 'The float version has three fins.', 'The springy flat legs were invented by a racing pilot, Steve Wittman.'],
  },
  c310: {
    maker: 'Cessna', country: 'United States', role: 'Light twin', mark: '310 / U-3A', flew: '3 January 1953', built: '5,449', crew: '1, and 4 passengers',
    engine: 'Two Continental O-470 flat-sixes, 240 hp each', kmh: 350, span: 10.67, wiki: 'Cessna_310',
    story: [
      'It was the first Cessna twin after the war, and looked faster than anything else on the airfield. All the fuel was in the two tanks at the ends of the wings. The exhaust came out over the wing through tubes, which were meant to add a little thrust and mostly added noise.',
      'In 1957 the Air Force bought 160 exactly as they were, to carry officers and papers about. They were painted blue and white, and everyone called them the Blue Canoe. That is the one you see here. It was also a television star: Sky King, the flying rancher, had a 310B called the Songbird.',
    ],
    facts: ['The Songbird was the second 310B made. Cessna lent it to the programme for nothing.', 'From 1960 it had a swept fin, and from 1961 tanks that lean outwards.', 'One is in the national museum of the US Air Force.', 'It was made until 1980.'],
  },
  c185: {
    maker: 'Cessna', country: 'United States', role: 'Bush aircraft', mark: 'A185E', flew: 'July 1960', built: '3,916', crew: '1, and 5 passengers',
    engine: 'Continental IO-520 flat-six, 300 hp', kmh: 287, span: 10.92, wiki: 'Cessna_185_Skywagon',
    story: [
      'By 1960 nearly every new light aircraft had a wheel under the nose. That is easier, except on stones, snow and mud. For the people who fly there Cessna took its 180, made it stronger, gave it a larger fin and in time 300 horsepower. It lifts almost its own weight.',
      'In Alaska and in northern Canada it brings the food, the doctor and the school teacher. It stands on wheels, floats or skis, according to the season. The American government bought it for its friends as the U-17, and South Vietnam had about a hundred.',
    ],
    facts: ['The box under the belly holds another 136 kilos of freight.', 'There was a version with a tank for spraying, the AGcarryall.', 'It was made until 1985. When Cessna began again with small aircraft in the 1990s, this one was left out.', 'The fin has a long fillet in front of it. The 180 has a smaller one.'],
  },
  agwagon: {
    maker: 'Cessna', country: 'United States', role: 'Crop duster', mark: '188', flew: '19 February 1965', built: '3,976', crew: '1',
    engine: 'Continental IO-520 flat-six, 300 hp', kmh: 195, span: 12.7, wiki: 'Cessna_188',
    story: [
      'Cessna went to the people who spray fields and asked them what was wrong with the aircraft they had. Then it built this, with the tail of a Cessna 180 and a tank of glass fibre in the nose, which later held more than a thousand litres. It was so right from the start that nothing important was changed in seventeen years.',
      'In December 1978 Jay Prochnow was taking one across the Pacific to Australia when his direction finder failed, and he could not find Norfolk Island. The only aircraft near was a DC-10 of Air New Zealand with 88 passengers. Its captain, Gordon Vette, went to look for him, found him after hours of searching, and led him to the island.',
    ],
    facts: ['They came as AGwagon, AGpickup, AGtruck and AGhusky.', 'The air pressure of its own speed is led into the cabin, so that no spray gets in.', 'A cable runs from the cabin to the fin, to push power lines up out of the way.', 'Many of them now tow gliders.'],
  },
  folgore: {
    maker: 'Macchi', country: 'Italy', role: 'Fighter', mark: 'C.202 Folgore', flew: 'August 1940', built: 'About 1,150', crew: '1',
    engine: 'Alfa Romeo RA.1000, a Daimler-Benz DB 601 built in Italy, 1,160 hp', kmh: 600, span: 10.58, wiki: 'Macchi_C.202_Folgore',
    story: [
      'Folgore means thunderbolt. Mario Castoldi, who had designed Italy’s racing seaplanes, took his older fighter, gave it a German engine and a slim new body, and made it one of the best of its time.',
      'It fought over Malta, North Africa and Russia. Clive Caldwell, an Australian ace who met it in the air, called it one of the best and most undervalued of fighters. Its weakness was its guns: two machine guns, which tended to jam.',
    ],
    facts: ['The left wing is 21 centimetres longer than the right one, to balance the twist of the propeller.', 'The radio was so poor that pilots signalled by waggling their wings.', 'Later ones had a filter to keep the desert dust out of the engine.'],
  },
  do335: {
    maker: 'Dornier', country: 'Germany', role: 'Heavy fighter', mark: 'Do 335 A', flew: 'October 1943', built: '37', crew: '1',
    engine: '2 × Daimler-Benz DB 603 inverted V-12s, 1,800 hp each', kmh: 770, span: 13.8, wiki: 'Dornier_Do_335',
    story: [
      'Claude Dornier had put engines back to back on his flying boats for years. Here he set one in the nose and one behind the pilot, turning a propeller at the tail. It has the power of two engines with the drag of one, and flies straight if either stops.',
      'It was the fastest German aircraft with propellers, and one of the fastest anywhere. But engines arrived late and only a handful were delivered. It never saw combat.',
    ],
    facts: ['Pfeil, its name, means arrow.', 'The rear propeller and the upper fin could be blown off, so that the pilot could leave by ejection seat.', 'One is left, in a museum near Washington. When it was restored in the 1970s, those explosive charges were still in place.', 'French ace Pierre Clostermann met one in April 1945, and did not try to chase it.'],
  },
  g4m: {
    maker: 'Mitsubishi', country: 'Japan', role: 'Naval bomber', mark: 'G4M1', flew: 'October 1939', built: '2,435', crew: '7',
    engine: '2 × Mitsubishi Kasei 14-cylinder radials, 1,530 hp each', kmh: 428, span: 24.89, wiki: 'Mitsubishi_G4M',
    story: [
      'The navy asked for enormous range, and got it. There was a price: thin skin, no armour, and fuel tanks that did not seal when they were hit. Japanese crews called it the cigar, for its round body. Allied pilots called it the flying lighter.',
      'In December 1941 it helped to sink HMS Prince of Wales and HMS Repulse. No large warship that was fighting back had ever been sunk by aircraft alone before.',
    ],
    facts: ['The Allies gave Japanese aircraft first names. This one was Betty.', 'Admiral Yamamoto was killed in one in April 1943, when American P-38s were sent to find him.', 'Two of them, painted white with green crosses, carried the Japanese delegates on their way to arrange the surrender.', 'Not one complete aircraft is left.'],
  },
  skyraider: {
    maker: 'Douglas', country: 'United States', role: 'Attack aircraft', mark: 'A-1H', flew: 'March 1945', built: '3,180', crew: '1',
    engine: 'Wright R-3350 18-cylinder radial, 2,700 hp', kmh: 518, span: 15.25, wiki: 'Douglas_A-1_Skyraider',
    story: [
      'It arrived just too late for the Second World War, and looked out of date almost at once. It outlasted many jets. It could carry a huge load a long way, fly slowly and turn tightly, and that was just what soldiers on the ground needed.',
      'It fought in Korea and in Vietnam. There it became known as Sandy, the call sign of the aircraft that guarded rescues of shot-down airmen.',
    ],
    facts: ['In Vietnam, navy Skyraiders shot down two MiG-17 jets with their cannon.', 'In October 1965 one dropped a toilet among its bombs, as a joke.', 'It has 15 places to hang weapons.', 'Pilots also called it the Spad, after the fighter of the First World War.'],
  },
  vampire: {
    maker: 'de Havilland', country: 'United Kingdom', role: 'Jet fighter', mark: 'Vampire FB.5', flew: 'September 1943', built: 'About 4,780', crew: '1',
    engine: 'de Havilland Goblin 3 turbojet', kmh: 882, span: 11.58, wiki: 'De_Havilland_Vampire',
    story: [
      'It was Britain’s second jet fighter, after the Meteor, and the first with a single engine. The front of its body is plywood, made the way de Havilland had made the Mosquito. The tail sits on two booms, out of the way of the hot gas.',
      'It just missed the war and entered service in 1946. In July 1948 six of them became the first jets to fly across the Atlantic, stopping in Iceland and Greenland. About thirty air forces used it.',
    ],
    facts: ['In December 1945 Eric Brown landed one on HMS Ocean. It was the first time a pure jet had landed on a carrier.', 'One with longer wings set a height record of 18,119 metres in 1948.', 'The navy tried landing them without wheels, on a deck of rubber.', 'Swiss ones flew until 1990.'],
  },
  draken: {
    maker: 'Saab', country: 'Sweden', role: 'Interceptor', mark: 'J 35F', flew: 'October 1955', built: '651', crew: '1',
    engine: 'Svenska Flygmotor RM6C turbojet with afterburner', kmh: 2450, mach: 2.3, span: 9.42, wiki: 'Saab_35_Draken',
    story: [
      'Sweden wanted to stop bombers high up and very fast, from any stretch of road, with a ground crew of conscripts who had ten minutes to refuel and rearm. The answer was a wing nobody had tried: a sharp delta with a blunter one outside it.',
      'Saab first built a small one, nicknamed the little dragon, to see if the idea would fly. The full-size fighter reached Mach 2 in January 1960. It served in Sweden, Denmark, Finland and Austria, and never fought.',
    ],
    facts: ['Draken means both the dragon and the kite.', 'It could rear up and stall in an unusual way. Practising the cure led its pilots to the Cobra: nose up, brake hard on the air, and down again.', 'Austria flew the last ones, until 2005.'],
  },
  a7: {
    maker: 'Ling-Temco-Vought', country: 'United States', role: 'Light attack aircraft', mark: 'A-7E', flew: 'September 1965', built: '1,545', crew: '1',
    engine: 'Allison TF41 turbofan', kmh: 1111, span: 11.8, wiki: 'LTV_A-7_Corsair_II',
    story: [
      'It looks like a Crusader that shrank. The navy did not ask for speed. It wanted a cheap aircraft that carried a lot, flew far and wasted few bombs.',
      'A computer worked out where the bombs would fall, and a glass plate in front of the pilot showed it. No American aircraft had carried a modern display like that before. It went to Vietnam at the end of 1967, and later to Grenada, Libya and the Gulf.',
    ],
    facts: ['Pilots called it the SLUF. The polite version is Short Little Ugly Fella.', 'A moving map showed the pilot where he was.', 'The F-117 programme used it for support.', 'Greece flew the last ones, until 2014.'],
  },
  victor: {
    maker: 'Handley Page', country: 'United Kingdom', role: 'Strategic bomber, later a tanker', mark: 'Victor B.1', flew: 'December 1952', built: '86', crew: '5',
    engine: '4 × Armstrong Siddeley Sapphire turbojets', kmh: 1009, span: 33.53, wiki: 'Handley_Page_Victor',
    story: [
      'Britain ordered three jet bombers whose names begin with V: the Valiant, the Vulcan and this one. Its wing bends like a crescent moon. The sweep eases in three steps towards the tip, so that every part of it meets the speed of sound together.',
      'The white paint was there to throw back the heat of its own nuclear bomb. When missiles in submarines took over that job, Victors became tankers. In 1982 they refuelled the Vulcans that flew to the Falklands. It was the last V-bomber to retire, in 1993.',
    ],
    facts: ['In June 1956 one went faster than sound when its nose dropped a little. People heard the boom from Watford to Banbury.', 'Lined up with the runway, an early Victor would almost land itself.', 'In 2009 a retired one took off by accident during a fast run along a runway.'],
  },
  su25: {
    maker: 'Sukhoi', country: 'Soviet Union', role: 'Ground-attack aircraft', mark: 'Su-25', flew: 'February 1975', built: 'More than 1,000', crew: '1',
    engine: '2 × Soyuz/Tumansky R-195 turbojets', kmh: 975, span: 14.36, wiki: 'Sukhoi_Su-25',
    story: [
      'It does the same work as the American A-10: it flies low and slow over the battle and helps soldiers on the ground. The pilot sits in a bathtub of welded titanium, with a steel plate behind the head.',
      'It entered service in 1981 and was soon in Afghanistan, flying against fighters in the mountains. It has been used in many wars since, by many countries.',
    ],
    facts: ['Its Russian name is Grach, the rook. NATO calls it Frogfoot.', 'The pods at the wingtips open up as air brakes.', 'The gun has two barrels and carries 250 rounds.'],
  },
  tu160: {
    maker: 'Tupolev', country: 'Soviet Union', role: 'Strategic bomber', mark: 'Tu-160', flew: 'December 1981', built: 'About 40', crew: '4',
    engine: '4 × Kuznetsov NK-32 turbofans with afterburner', kmh: 2220, mach: 2.05, span: 55.7, wiki: 'Tupolev_Tu-160',
    story: [
      'It is the largest and heaviest supersonic bomber ever to enter service. It is longer than a B-52, and its engines are the most powerful ever fitted to a combat aircraft. The wings swing forward for take-off and back for speed.',
      'When the Soviet Union broke up, 19 of them were in Ukraine. Russia bought eight back, and the other eleven were scrapped. The type first went to war in 2015, over Syria, and new ones are being built.',
    ],
    facts: ['It is painted white against the flash of a nuclear explosion. Its crews call it the White Swan.', 'It set 44 world speed records for its weight in 1989 and 1990.', 'In 2010 two of them stayed in the air for 23 hours.', 'NATO calls it Blackjack.'],
  },
  j20: {
    maker: 'Chengdu Aircraft Corporation', country: 'China', role: 'Stealth fighter', mark: 'J-20A', flew: 'January 2011', built: 'About 500 by 2026', crew: '1',
    engine: '2 × Shenyang WS-10C turbofans with afterburner', kmh: 2130, mach: 2.0, span: 13.01, wiki: 'Chengdu_J-20',
    story: [
      'China showed it to the public in 2016 and put it into service the next year. Only the United States had fielded a stealth fighter before. It is long and carries its missiles inside.',
      'Small wings behind the cockpit help it to turn, and the two fins swivel whole. A smooth bump in each air intake does the work of the moving plates in older jets, and helps to hide the engine from radar.',
    ],
    facts: ['It is also called Weilong, which means mighty dragon.', 'The J-20S is the first stealth fighter with two seats.', 'The first ones used Russian engines. Later ones have Chinese engines.'],
  },
  tristar: {
    maker: 'Lockheed', country: 'United States', role: 'Wide-body airliner', mark: 'L-1011-1', flew: 'November 1970', built: '250', crew: '3, with up to 400 passengers',
    engine: '3 × Rolls-Royce RB211 turbofans', kmh: 998, span: 47.35, wiki: 'Lockheed_L-1011_TriStar',
    story: [
      'It came third, after the 747 and the DC-10. The third engine sits at the end of the body and breathes through a curved duct in the roof. The autopilot was so good that the TriStar was the first wide airliner allowed to land with no visibility at all.',
      'Trouble at Rolls-Royce, who made the engines, cost it two years, and airlines had bought the DC-10 by then. Lockheed built 250, sold fewer than it had hoped, and never made another airliner.',
    ],
    facts: ['Kitchens and even a lounge could go on the lower deck.', 'The Royal Air Force used some, and they took over from Victors as tankers.', 'The last one flying, Stargazer, launches rockets into orbit from under its belly.'],
  },
  beluga: {
    maker: 'Airbus', country: 'Europe', role: 'Oversize cargo aircraft', mark: 'A330-743L BelugaXL', flew: 'July 2018', built: '6', crew: '2, with 4 courier seats',
    engine: '2 × Rolls-Royce Trent 700 turbofans', kmh: 737, pace: 'Cruising speed', span: 60.3, wiki: 'Airbus_BelugaXL',
    story: [
      'Airbus makes wings in one country and bodies in another, and has to bring them together. So it took an A330 and built a hall on its back, 8.8 metres across. The cockpit had to move down, below the cargo floor, so that the front could open.',
      'It can carry two wings of an A350 at once. The older Beluga could carry only one. The first entered service in January 2020.',
    ],
    facts: ['Airbus let its workers choose the paint from six designs. They voted for the smile of a beluga whale.', 'The hold is not pressurised as a passenger cabin is.', 'The great front door is held shut by 24 latches.', 'It needed a fin half as big again, and extra fins on the tail.'],
  },
  tu144: {
    maker: 'Tupolev', country: 'Soviet Union', role: 'Supersonic airliner', mark: 'Tu-144D', flew: '31 December 1968', built: '16', crew: '3, with about 150 passengers',
    engine: '4 × Kolesov RD-36-51 turbojets', kmh: 2500, mach: 2.15, span: 28.8, wiki: 'Tupolev_Tu-144',
    story: [
      'It took off on the last day of 1968, two months before Concorde, and was the first airliner to fly faster than sound and then twice as fast. The two looked so alike that the newspapers called it Concordski.',
      'It had been hurried. One broke up in the air at the Paris Air Show in 1973. Passenger flights began in November 1977 and stopped after seven months. Only 55 flights ever carried passengers.',
    ],
    facts: ['Two small wings fold out behind the cockpit to help it land more slowly. They were called the moustache.', 'It landed with a braking parachute.', 'Pilots of the Soviet space shuttle, Buran, trained on it.', 'NASA flew one for research from 1996 to 1999.'],
  },
  be2: {
    maker: 'Royal Aircraft Factory, designed by Geoffrey de Havilland and E. T. Busk', country: 'United Kingdom', role: 'Reconnaissance, bomber and night fighter', mark: 'B.E.2c', flew: '1 February 1912', built: 'About 3,500', crew: '2',
    engine: 'RAF 1a V8, 90 hp', kmh: 116, span: 11.28, wiki: 'Royal_Aircraft_Factory_B.E.2',
    story: [
      'It was made to fly itself, so that both men could look at the ground and take photographs. That worked. But an aircraft that wants to fly straight does not want to turn, and when Fokkers with machine guns came it could not get away. It had to stay at the front long after it was out of date. In April 1917, Bloody April, 60 were lost.',
      'At night the same calm made it a hunter of airships. In September 1916 William Leefe Robinson shot down SL 11, the first German airship brought down over Britain, and was given the Victoria Cross. Five more airships followed.',
    ],
    facts: ['A B.E.2a was the first aircraft of the Royal Flying Corps to arrive in France in the war, in August 1914.', 'The observer sat in front, among the struts and wires, where a gun was hard to use.', 'Against airships it fired a mixture of explosive and incendiary bullets, upwards from below.', 'In 1919 one made the first flight across Australia, from Melbourne to Darwin. It took almost four weeks.'],
  },
  pup: {
    maker: 'Sopwith, designed by Herbert Smith', country: 'United Kingdom', role: 'Single-seat fighter', mark: 'Pup', flew: '9 February 1916', built: '1,796', crew: '1',
    engine: 'Le Rhône 9C 9-cylinder rotary, 80 hp', kmh: 180, span: 8.08, wiki: 'Sopwith_Pup',
    story: [
      'It had half the power and half the guns of the German Albatros D.III. But it was so light, with so much wing, that it could out-turn one easily, above all high up. The ace James McCudden said that it would turn twice to an Albatros’s once.',
      'It was a pioneer at sea too. On 2 August 1917 Edwin Dunning landed one on HMS Furious, the first landing on a moving ship. On his third landing the Pup went over the side, and he was killed.',
    ],
    facts: ['Its official name was the Sopwith Scout. Pilots said it looked like the pup of the bigger 1½ Strutter, and the name stuck.', 'Manfred von Richthofen wrote after meeting one: “We saw at once that the enemy aeroplane was superior to ours.”', 'One took off from a platform on a cruiser, HMS Yarmouth, and shot down the Zeppelin L 23.'],
  },
  nieuport28: {
    maker: 'Nieuport, designed by Gustave Delage', country: 'France', role: 'Single-seat fighter', mark: 'Nieuport 28 C.1', flew: '14 June 1917', built: 'About 300', crew: '1',
    engine: 'Gnome Monosoupape 9N rotary, 160 hp', kmh: 196, span: 8, wiki: 'Nieuport_28',
    story: [
      'France had chosen the SPAD S.XIII and did not need it. The Americans, who had just arrived and had no fighters, did. Four of their squadrons flew it from March to August 1918. On 14 April Alan Winslow and Douglas Campbell of the 94th each shot down an enemy, right over their own airfield.',
      'It was quick to turn and pleasant to fly, but it had a nasty habit. When a pilot pulled out sharply from a steep dive, the front edge of the top wing could break off and take the cloth with it.',
    ],
    facts: ['The first ones came without guns, because there were none to spare.', 'Eddie Rickenbacker, who won 26 victories, began his war in one.', 'Quentin Roosevelt, a son of President Theodore Roosevelt, was shot down and killed in one.', 'Some went to Hollywood after the war and appeared in films such as The Dawn Patrol.'],
  },
  breguet14: {
    maker: 'Breguet', country: 'France', role: 'Bomber and reconnaissance', mark: '14 B.2', flew: '21 November 1916', built: 'About 8,000', crew: '2',
    engine: 'Renault 12Fcx V12, 300 hp', kmh: 195, span: 14.36, wiki: 'Breguet_14',
    story: [
      'Most aircraft of its day had bones of wood. Louis Breguet used duralumin, a light metal invented only ten years before. The result was square, plain and tough. He flew the first one himself.',
      'It bombed by day from 1917. After the war it carried passengers, patients and letters. Pierre-Georges Latécoère’s airline had a hundred built for its mail, and used 106 of them for flights over the Sahara. The factories went on making it until 1928.',
    ],
    facts: ['Racks under the lower wing held 32 small bombs.', 'Windows in the sides of the body helped the man at the back to aim them.', 'In January 1919 one flew across the Mediterranean and back.', 'One variant was a flying ambulance.'],
  },
  dh4: {
    maker: 'Airco, designed by Geoffrey de Havilland', country: 'United Kingdom', role: 'Day bomber', mark: 'DH.4', flew: 'August 1916', built: '6,295, of which 4,846 in the United States', crew: '2',
    engine: 'Rolls-Royce Eagle VIII V12, 375 hp', kmh: 230, span: 13.21, wiki: 'Airco_DH.4',
    story: [
      'With the Rolls-Royce Eagle in its nose it was so fast, and flew so high, that German fighters found it hard to catch. Often it needed no escort. In August 1918 Egbert Cadbury and Robert Leckie shot down the Zeppelin L 70 from one.',
      'America built more of them than Britain did, with its own Liberty engine. They carried the mail there for years after the war. In September 1922 Jimmy Doolittle crossed the United States in one in 21 hours and 19 minutes, with a single stop.',
    ],
    facts: ['The two men sat far apart with the fuel tank between them, and could hardly talk to each other.', 'It took part in the first trials of refuelling in the air, in 1923. One stayed up for more than 37 hours.', 'The US Army kept it until 1932.'],
  },
  junkersj1: {
    maker: 'Junkers, designed by Otto Mader', country: 'Germany', role: 'Armoured ground attack and observation', mark: 'J.I', flew: '28 January 1917', built: '227', crew: '2',
    engine: 'Benz Bz.IV 6-cylinder, 200 hp', kmh: 155, span: 16, wiki: 'Junkers_J.I',
    story: [
      'It was the first aircraft made all of metal to be built in numbers. The engine, the fuel and both men sat in a bathtub of steel, 5 millimetres thick and 470 kilograms heavy. It flew low over the trenches to see where everyone was.',
      'It handled like a cart, and crews called it the furniture van. They liked it all the same, because it brought them home. Only one is thought to have been shot down from the ground, and some sources say that none were lost in combat at all.',
    ],
    facts: ['It dropped food and ammunition to soldiers who were cut off.', 'Some had two guns that fired down through the floor, but they were too hard to aim.', 'Its controls were moved by rods, not by the usual cables.'],
  },
  ca3: {
    maker: 'Caproni', country: 'Italy', role: 'Heavy bomber', mark: 'Ca.3, later called Ca.33', flew: 'Late 1916', built: 'Between 250 and 300', crew: '4',
    engine: '3 × Isotta-Fraschini V.4B, 150 hp each', kmh: 137, span: 22.74, wiki: 'Caproni_Ca.3',
    story: [
      'It has two bodies and three engines. Two of them pull, one on the front of each body. The third pushes, at the back of the open tub in the middle, where the crew sat. Italy sent it to bomb targets in Austria-Hungary.',
      'The gunner at the back had the worst place in the war. He stood on top of the middle engine, inside a cage, with a propeller turning just behind him.',
    ],
    facts: ['The Italian Navy used some to drop torpedoes.', 'France used it as well, and built some under licence.', 'It is hard to look up: the maker, the army and the maker again, after the war, gave it three different sets of names.'],
  },
  hp400: {
    maker: 'Handley Page', country: 'United Kingdom', role: 'Heavy night bomber', mark: 'O/400', flew: '17 December 1915', built: 'About 600, of which 554 O/400s', crew: '4 or 5',
    engine: '2 × Rolls-Royce Eagle VIII V12, 360 hp each', kmh: 157, span: 30.48, wiki: 'Handley_Page_Type_O',
    story: [
      'The navy wanted “a bloody paralyser of an aircraft”, and Frederick Handley Page built it. It was one of the largest aircraft in the world. It flew at night, against railways, airfields and factories in Germany and behind the front. Up to forty went out on one raid.',
      'It could carry a single bomb of 750 kilograms. After the war it took officials between London and Paris for the peace talks, and then paying passengers.',
    ],
    facts: ['Its wings fold back, so that it could fit in a hangar.', 'For years people in Britain called any big aircraft a Handley Page. The word even got into a dictionary.', 'In April 1925 passengers on the way from London to Paris watched a film in one: The Lost World.', 'China bought six to carry passengers and mail.'],
  },
  felixstowe: {
    maker: 'Naval air station Felixstowe, designed by John Cyril Porte', country: 'United Kingdom', role: 'Patrol flying boat', mark: 'F.2A', flew: 'July 1916', built: '175', crew: '4',
    engine: '2 × Rolls-Royce Eagle VIII V12, 345 hp each', kmh: 154, span: 29.15, wiki: 'Felixstowe_F.2',
    story: [
      'Britain had bought flying boats from Curtiss in America. They flew well, but their hulls were weak and poor on the water. John Porte, a naval officer, drew a better hull and put it under the American wings. The new boat was far superior.',
      'It patrolled over the sea for up to six hours, looking for U-boats and Zeppelins. For its size it turned very well, and it often fought enemy fighters.',
    ],
    facts: ['The loud paint was not for hiding. It let friends know each other in a fight, and made a boat that had come down on the water easy to find.', 'There was one gun in the nose and three more amidships.', 'The United States Navy flew it too.', 'Its hull was built round a strong wooden box, with a planing bottom and sponsons added outside.'],
  },
  d8: {
    maker: 'Fokker, designed by Reinhold Platz', country: 'Germany', role: 'Single-seat fighter', mark: 'D.VIII, first called E.V', flew: 'May 1918', built: 'About 381', crew: '1',
    engine: 'Oberursel UR.II 9-cylinder rotary, 110 hp', kmh: 204, span: 8.34, wiki: 'Fokker_D.VIII',
    story: [
      'One wing, no wires, and very little else. It was agile and easy to fly, and climbed to 1,000 metres in two minutes. Emil Rolff scored the first victory in one on 17 August 1918. Two days later the wing broke in flight and he was killed.',
      'All of them were grounded. The design was not at fault, most accounts say: the wings had been made of poor timber, and badly, in a piano factory. With better wings it came back in October as the D.VIII. The war had three weeks left.',
    ],
    facts: ['Its nickname is the Flying Razor.', 'It is said to have won the last air fight of the war.', 'Poland captured 17 and flew some of them.'],
  },
  staaken: {
    maker: 'Zeppelin-Staaken, designed by Alexander Baumann', country: 'Germany', role: 'Giant bomber', mark: 'R.VI', flew: '1916', built: '18', crew: '10',
    engine: '4 × Mercedes D.IVa, 260 hp each, or Maybach Mb.IVa, 245 hp each', kmh: 135, span: 42.2, wiki: 'Zeppelin-Staaken_R.VI',
    story: [
      'It was almost as wide as a B-29, and made of wood. Four engines sat back to back in two pods. In each pod a mechanic rode between his two engines for the whole flight. The pilots sat in a closed cabin with windows, which was very rare in those days.',
      'From December 1917 to May 1918 these giants made eleven raids on England. A mission took seven hours. In February 1918 one dropped the first bomb of 1,000 kilograms on London. None was lost in combat over Britain, though two crashed on the way home.',
    ],
    facts: ['It stood on 18 wheels.', 'Fifty people on the ground were needed for each one.', 'Three racks in the belly held seven bombs each.', 'Of the 18, six were left after the war.'],
  },
  lilienthal: {
    maker: 'Otto Lilienthal', country: 'Germany', role: 'Glider, sold to the public', mark: 'Normalsegelapparat', flew: '1893', built: 'About 10', crew: '1',
    engine: 'None: it glides', kmh: 0, span: 6.7, wiki: 'Lilienthal_Normalsegelapparat',
    story: [
      'Otto Lilienthal studied storks, measured how curved wings lift, and then jumped off hills to see if he was right. He made more than 2,000 glides, some as long as 250 metres, and steered by swinging his body. Photographs of him in the air went round the world.',
      'This was his standard model, and the first aircraft ever built in series and sold. On 9 August 1896 a gust stopped his glider in the air and it fell. He died the next day. The Wright brothers said that he was the one who had set them going.',
    ],
    facts: ['It weighed about 20 kilograms.', 'He had his own hill, 15 metres high, built near Berlin to jump from.', 'On a good wind he could hang still in the air and shout down to the photographer.', 'All his flights together came to only about five hours.'],
  },
  langley: {
    maker: 'Samuel Langley', country: 'United States', role: 'Experimental aeroplane', mark: 'Aerodrome A', flew: 'Never, in 1903', built: '1', crew: '1',
    engine: 'Manly-Balzer 5-cylinder radial, 52 hp', kmh: 0, span: 14.8, wiki: 'Langley_Aerodrome',
    story: [
      'Samuel Langley ran the Smithsonian Institution, and his small unmanned models had flown well. The US Army gave him 50,000 dollars for one that could carry a man. A catapult on the roof of a houseboat was to throw it into the air above the Potomac river.',
      'It was tried on 7 October and on 8 December 1903, and both times it went straight into the water. The pilot, Charles Manly, was pulled out unhurt. Nine days after the second try the Wright brothers flew. In this game it finally does what it was built for.',
    ],
    facts: ['Langley called his machines aerodromes, from the Greek for “air runner”.', 'Its engine was one of the best of its day for its weight.', 'In 1914 Glenn Curtiss changed it a good deal and got it to hop. The Smithsonian used that against the Wrights, and the quarrel lasted until 1942.', 'It is in the museum today, near Washington.'],
  },
  bis14: {
    maker: 'Alberto Santos-Dumont', country: 'France', role: 'Pioneer biplane', mark: '14-bis', flew: 'September 1906', built: '1', crew: '1',
    engine: 'Antoinette V-8, 50 hp', kmh: 40, span: 11.5, wiki: 'Santos-Dumont_14-bis',
    story: [
      'Alberto Santos-Dumont, a Brazilian in Paris, was already famous for his airships. On 23 October 1906 he flew this box kite with an engine more than 50 metres in front of a crowd. On 12 November he flew 220 metres in 22 seconds: the first such flights in public in Europe.',
      'It flew tail first, with the pilot standing in a wicker basket. The Wrights had flown much further by then, but almost nobody had seen it and few in Europe believed it. In Brazil many people still call Santos-Dumont the true inventor of the aeroplane.',
    ],
    facts: ['Its name means “14 again”: it was first tested hanging from his airship number 14.', 'It is made of bamboo, pine and Japanese silk.', 'He worked the ailerons with his shoulders.', 'People also called it the Bird of Prey.'],
  },
  junebug: {
    maker: 'Aerial Experiment Association', country: 'United States', role: 'Pioneer biplane', mark: 'June Bug', flew: '21 June 1908', built: '1', crew: '1',
    engine: 'Curtiss V-8, 40 hp', kmh: 63, span: 12.95, wiki: 'AEA_June_Bug',
    story: [
      'Alexander Graham Bell, who invented the telephone, gathered a team of young men to build aeroplanes. Glenn Curtiss, a maker of racing motorcycles, designed this one. Bell named it after the beetles that were flying about that month.',
      'On 4 July 1908 Curtiss flew it 1,550 metres in 1 minute and 42 seconds in front of a crowd, and won the Scientific American Cup, the first aviation prize in the United States. The Wright brothers had been offered the first try, and had declined.',
    ],
    facts: ['The wings are yellow because of the ochre in the varnish that sealed them.', 'It was in one of the first films of an aeroplane made in America.', 'Later it was put on floats and called the Loon. It never left the water, and then it sank.'],
  },
  cody1: {
    maker: 'Samuel Cody, for the British Army', country: 'United Kingdom', role: 'Pioneer biplane', mark: 'No. 1', flew: '16 October 1908', built: '1', crew: '1',
    engine: 'Antoinette V-8, 50 hp', kmh: 105, span: 15.85, wiki: 'British_Army_Aeroplane_No_1',
    story: [
      'Samuel Cody came from America with a Wild West show, and built kites big enough to lift a soldier. The British Army hired him, and then let him build an aeroplane. On 16 October 1908 he flew it 424 metres at Farnborough, the first recognised powered flight in Britain, and crashed at the end of it.',
      'The Army soon lost interest and let him keep the machine. He went on improving it, and on 8 September 1909 he flew for more than an hour across the country. It is drawn here as it was by then.',
    ],
    facts: ['His wife Lela was the first woman to fly in an aeroplane in Britain.', 'He once crossed the Channel in a boat pulled by a kite.', 'He told people that he was the son of Buffalo Bill Cody. They were not related.'],
  },
  silverdart: {
    maker: 'Aerial Experiment Association', country: 'United States and Canada', role: 'Pioneer biplane', mark: 'Silver Dart', flew: 'December 1908', built: '1', crew: '1',
    engine: 'Curtiss V-8, 50 hp', kmh: 65, span: 12.22, wiki: 'AEA_Silver_Dart',
    story: [
      'The last aircraft of Alexander Graham Bell’s team was built in New York State and taken to his summer home in Nova Scotia. On 23 February 1909 horses and men on skates pulled it out on the ice of Baddeck Bay, and Douglas McCurdy flew it for about 800 metres.',
      'It was the first powered flight in Canada. By March McCurdy was flying circles of more than 35 kilometres. In August he showed it to the Army at Petawawa. It landed in soft sand on its fifth flight there, and was wrecked.',
    ],
    facts: ['Its name comes from the silvery balloon cloth on its wings.', 'McCurdy had been born in the village beside that same frozen bay.', 'For the hundredth birthday, in 2009, a copy was built and flown at Baddeck.'],
  },
  roe1: {
    maker: 'Alliott Verdon Roe', country: 'United Kingdom', role: 'Pioneer triplane', mark: 'Roe I', flew: 'Summer 1909', built: '2', crew: '1',
    engine: 'JAP V-twin, 9 hp', kmh: 40, span: 6.1, wiki: 'Roe_I_Triplane',
    story: [
      'Alliott Verdon Roe had very little money. He built this in a stable, covered it with brown paper backed with thin cloth, and used an engine meant for a motorcycle. He kept it under a railway arch beside Walthamstow Marshes, near London.',
      'In the summer of 1909 it became the first all-British aeroplane to fly. On 23 July it covered about 270 metres. Roe’s next company was called Avro, and it built the Lancaster and the Vulcan, which are both in this hangar too.',
    ],
    facts: ['It is called Bullseye after a brand of braces: his brother made them, and had helped to pay for it.', 'The tail has three wings as well, and helps to carry the weight.', 'The first one is in the Science Museum in London.'],
  },
  antoinette: {
    maker: 'Antoinette', country: 'France', role: 'Pioneer monoplane', mark: 'Antoinette VII', flew: 'July 1909', built: 'Several', crew: '1',
    engine: 'Antoinette V-8, 50 hp', kmh: 70, span: 12.8, wiki: 'Antoinette_VII',
    story: [
      'Léon Levavasseur made light engines for racing boats, and his aeroplanes looked the part, with a varnished wooden body like a rowing boat. His pilot, Hubert Latham, was the favourite to be first across the Channel. On 19 July 1909 his engine stopped halfway and he came down on the sea.',
      'Blériot crossed on the 25th. Two days later Latham tried again in this Antoinette VII, and fell into the water only about 1.6 kilometres from England. In August he won the height prize at Reims, at 155 metres.',
    ],
    facts: ['When the ship came for him the first time, he was sitting on the floating aeroplane with a cigarette.', 'The pilot turned one wheel at his side to climb and another to bank.', 'The aircraft and the engines were named after Antoinette, the daughter of the man who paid for them.'],
  },
  farman3: {
    maker: 'Farman', country: 'France', role: 'Pioneer biplane', mark: 'Farman III', flew: 'April 1909', built: 'Many', crew: '1 or 2',
    engine: 'Gnome Omega rotary, 50 hp', kmh: 60, span: 10, wiki: 'Farman_III',
    story: [
      'Henry Farman bought an aeroplane from the Voisin brothers, fell out with them, and built his own. It was simple, steady and easy to repair, and so many people bought or copied it that for a while it was simply what an aeroplane looked like.',
      'At Reims in August 1909 he flew it 180 kilometres without landing and won the prize for distance. In April 1910 Louis Paulhan flew one from London to Manchester, and won a prize of 10,000 pounds that had waited four years.',
    ],
    facts: ['In 1910 King Ferdinand of Bulgaria went up as a passenger: the first head of state to fly.', 'A Farman made the first powered flight in Japan, in 1910, and that one is still kept there.', 'Of the first 354 French pilots, 81 passed the test on one of these.'],
  },
  fabre: {
    maker: 'Henri Fabre', country: 'France', role: 'First seaplane', mark: 'Hydravion', flew: '28 March 1910', built: '1', crew: '1',
    engine: 'Gnome Omega rotary, 50 hp', kmh: 89, span: 14, wiki: 'Fabre_Hydravion',
    story: [
      'Henri Fabre came from a family of shipowners in Marseille, and wanted to fly from water. On 28 March 1910, on a lagoon near Martigues, his strange machine rose from the surface and flew about 500 metres. Nobody had ever done that before, and Fabre had never flown anything before.',
      'It flies tail first, with its cloth hung like sails behind open wooden beams, and the pilot sits astride the top one. In April 1911 it was wrecked at Monaco, but was put together again. It can be seen at Le Bourget, near Paris.',
    ],
    facts: ['Within a week he had flown more than five kilometres.', 'Fabre went on to make floats for other builders.', 'He lived to be 101.'],
  },
  coanda: {
    maker: 'Henri Coandă', country: 'France', role: 'Experimental biplane', mark: 'Coandă-1910', flew: 'Probably never', built: '1', crew: '1',
    engine: 'Clerget 4-cylinder, 50 hp, driving a fan', kmh: 0, span: 10.3, wiki: 'Coandă-1910',
    story: [
      'Every aircraft at the Paris air show of October 1910 had a propeller except this one. Henri Coandă, a young Romanian, had put a fan inside a drum on its nose, driven by a car engine, to blow the air backwards. He called it a turbo-propulseur.',
      'Many years later he said that it had also burned fuel in that stream, and that it had flown once and crashed. Nobody at the time wrote that down, and most historians do not believe that it flew, or that it was a jet. In this game it gets its chance.',
    ],
    facts: ['Its wings had no bracing wires, which was very unusual.', 'The four surfaces of the tail are set like an X.', 'Romania put it on a coin and a stamp in 2010.', 'Coandă became famous for the Coandă effect: the way a stream of air clings to a curved surface.'],
  },
  curtissd: {
    maker: 'Curtiss', country: 'United States', role: 'Pioneer pusher biplane', mark: 'Model D “Headless”', flew: '1911', built: 'Unknown', crew: '1',
    engine: 'Curtiss E-4, 40 hp', kmh: 80, span: 11.66, wiki: 'Curtiss_Model_D',
    story: [
      'The pilot of a Curtiss Pusher sat right out in front, with nothing before him but a wheel. It was one of the first aeroplanes built in any number, and it came apart so easily that it could be sent from show to show by train.',
      'On 14 November 1910 Eugene Ely took off in a Curtiss from a platform on the cruiser USS Birmingham. On 18 January 1911 he landed on the USS Pennsylvania, turned round and flew off again. Ropes with sandbags stopped him. Aircraft carriers still stop aircraft with wires.',
    ],
    facts: ['It is called headless because the elevator in front was found not to be needed, by accident.', 'The pilot worked the ailerons by leaning, with a frame around his shoulders.', 'In August 1910 Jacob Fickel fired a rifle from a Curtiss: the first shots from an aeroplane.'],
  },
  vinfiz: {
    maker: 'Wright Company', country: 'United States', role: 'Biplane for exhibitions', mark: 'Model EX', flew: '1911', built: '2', crew: '1',
    engine: 'Wright 4-cylinder, 35 hp', kmh: 82, span: 9.75, wiki: 'Wright_Model_EX',
    story: [
      'A newspaper owner, William Randolph Hearst, offered 50,000 dollars to whoever crossed America by air in 30 days. Calbraith Rodgers, who had learnt to fly that same summer, set off from New York on 17 September 1911. A maker of a grape drink called Vin Fiz paid, and got its name on the wings.',
      'He stopped 75 times, and 16 of those were crashes. He reached Pasadena in California on 5 November, 49 days later and 19 days too late for the prize. He was still the first to cross the United States by air.',
    ],
    facts: ['A train followed him with spare parts, a workshop and the Wrights’ own mechanic, Charlie Taylor.', 'In all he was in the air for less than 84 hours.', 'On 10 December he flew on to Long Beach, and rolled its wheels into the Pacific.', 'It is in the National Air and Space Museum in Washington.'],
  },
  moraneh: {
    maker: 'Morane-Saulnier', country: 'France', role: 'Sports monoplane', mark: 'Type H', flew: '1913', built: 'At least 26 for the French Army, and others', crew: '1',
    engine: 'Le Rhône 9C rotary, 80 hp', kmh: 120, span: 9.12, wiki: 'Morane-Saulnier_H',
    story: [
      'Small, light and quick, this was one of the best monoplanes just before the war. In June 1913 Roland Garros won the prize for precise landing with one in Austria. The French Army bought 26.',
      'On 23 September 1913 Garros flew from Fréjus in France to Bizerte in Tunisia, the first flight across the Mediterranean. It took nearly eight hours. Some books say he used this Type H, and others its bigger sister, the Type G.',
    ],
    facts: ['Anthony Fokker studied one, and his copy grew into the Eindecker, the first real fighter.', 'There are no ailerons: the wings themselves are twisted.', 'The tennis stadium in Paris is named after Garros, who was a pilot and not a tennis player.'],
  },
};

/*
 * Lesbian Sex Positions for the Lesbianed Mod
 * 
 * Extends the base game's position system with lesbian-specific subtypes.
 * All positions are tagged with "lesbian" as the first tag.
 * 
 * Custom subtypes added:
 *   scissoring → Scissoring and grinding positions
 *   tribbing   → Body-to-body tribbing positions
 *   oral       → Pussy eating (both directions) and 69
 *   fingering  → Finger-based positions
 *   toys       → Strap-on, dildo, wand, vibrator positions
 * 
 * Direction convention:
 *   Active  = Player is doing the work / in control
 *   Passive = NPC is doing the work / in control
 * 
 * For oral/strap-on/toys positions, we include BOTH directions:
 *   Active oral   = Player eating NPC out
 *   Passive oral  = NPC eating player out
 *   Active toys   = Player using toy ON the NPC
 *   Passive toys  = NPC using toy ON the player
 * 
 * "his pleasure" / "his satisfaction" map to HER pleasure/satisfaction
 * in the lesbian context (engine field names are reused).
 * 
 * Toy-gated positions include a tag for the required toy:
 *   "strap-on", "dildo", "wand", "vibrator", "double-ended"
 */

// Register custom lesbian subtypes
const LESBIAN_SUBTYPES = ["scissoring", "tribbing", "oral", "fingering", "toys"];
window.GE.position_subtypes.push(...LESBIAN_SUBTYPES);

const LESBIAN_CHARACTERS = [
    "alina", "cassidy", "ella", "jade", "jia",
    "lana", "liya", "mia", "rae", "scarlit"
];

// Registers the full lesbian position set (and its video slugs) for one character
// preset. Repeat calls for the same character are no-ops. Exposed on window.GE so
// modded playable characters can be registered on demand at scene time (see the
// (lesbianed_ensure_positions:) macro) instead of erroring out of the bedroom.
const LESBIANED_POSITION_CHARS = new Set();
function registerLesbianedPositionsFor(char) {
    if (!char || LESBIANED_POSITION_CHARS.has(char)) return;
    LESBIANED_POSITION_CHARS.add(char);

    // Safety net - character should already be initialized by base game
    init_character_for_position(char);

    // Characters already initialized by the base game won't have our new subtypes
    // in their type maps, so we need to manually add them
    const charMap = window.GE.position_database.get(char);
    if (charMap) {
        for (const type of window.GE.position_types) {
            const typeMap = charMap.get(type);
            if (typeMap) {
                for (const subtype of LESBIAN_SUBTYPES) {
                    if (!typeMap.has(subtype)) {
                        typeMap.set(subtype, new Map());
                    }
                }
            }
        }
    }

    // ============================================================
    // ACTIVE SCISSORING — Player on top / in control
    // ============================================================
    positions(
        char,
        "active",
        "scissoring",
        {
            name: "basic scissoring",
            flavor: "Lock legs together and find the rhythm.",
            position: "scissoring",
            athletics: 4,
            roughness: 2,
            "your pleasure": 6,
            "pleasure factor": "both",
            "his pleasure": 6,
            "his satisfaction": 5,
            rhythm: 600,
            tags: ["lesbian", "scissoring", "grinding"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
        {
            name: "aggressive scissoring",
            flavor: "Grind harder - make her scream your name.",
            position: "scissoring",
            athletics: 8,
            roughness: 7,
            "your pleasure": 9,
            "pleasure factor": "both",
            "his pleasure": 9,
            "his satisfaction": 8,
            rhythm: 400,
            tags: ["lesbian", "scissoring", "rough", "grab legs"],
            skill: "active sex",
            "skill level": 7,
            locations: ["bed"],
        },
        {
            name: "slow scissoring",
            flavor: "Take it slow. Feel every part of her against you.",
            position: "scissoring",
            athletics: 3,
            roughness: 1,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 5,
            "his satisfaction": 6,
            rhythm: 800,
            tags: ["lesbian", "scissoring", "slow", "intimate", "eye contact"],
            skill: "active sex",
            "skill level": 1,
            locations: ["bed", "couch"],
        },
        {
            name: "standing scissoring",
            flavor: "Pin her against the wall and grind.",
            position: "scissoring",
            athletics: 9,
            roughness: 6,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 8,
            "his satisfaction": 9,
            rhythm: 450,
            tags: ["lesbian", "scissoring", "standing", "dominant", "against wall"],
            skill: "active sex",
            "skill level": 8,
            locations: ["bed", "couch", "floor"],
        },
    );

    // ============================================================
    // PASSIVE SCISSORING — NPC on top / in control
    // ============================================================
    positions(
        char,
        "passive",
        "scissoring",
        {
            name: "she scissors you",
            flavor: "She locks legs with you and grinds from the top.",
            position: "scissoring",
            athletics: 3,
            roughness: 4,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 8,
            "his satisfaction": 5,
            rhythm: 550,
            tags: ["lesbian", "scissoring", "passive", "grinding"],
            skill: "passive sex",
            "skill level": 2,
            locations: ["bed"],
        },
        {
            name: "rough scissoring",
            flavor: "She's grinding against you relentlessly.",
            position: "scissoring",
            athletics: 5,
            roughness: 8,
            "your pleasure": 8,
            "pleasure factor": "both",
            "his pleasure": 9,
            "his satisfaction": 7,
            rhythm: 380,
            tags: ["lesbian", "scissoring", "passive", "rough", "grab hips"],
            skill: "passive sex",
            "skill level": 6,
            locations: ["bed"],
        },
    );

    // ============================================================
    // ACTIVE TRIBBING — Player on top, body-to-body
    // ============================================================
    positions(
        char,
        "active",
        "tribbing",
        {
            name: "gentle tribbing",
            flavor: "Press close together, skin to skin, and grind slow.",
            position: "tribbing",
            athletics: 4,
            roughness: 2,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 7,
            "his satisfaction": 5,
            rhythm: 650,
            tags: ["lesbian", "tribbing", "intimate", "kiss", "body contact"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
        {
            name: "intense tribbing",
            flavor: "Grind pussy to pussy until you both lose your minds.",
            position: "tribbing",
            athletics: 8,
            roughness: 5,
            "your pleasure": 9,
            "pleasure factor": "both",
            "his pleasure": 8,
            "his satisfaction": 8,
            rhythm: 400,
            tags: ["lesbian", "tribbing", "rough", "grab hair", "eye contact"],
            skill: "active sex",
            "skill level": 7,
            locations: ["bed"],
        },
        {
            name: "face riding",
            flavor: "Sit on her face and let her tongue do the work.",
            position: "face sitting",
            athletics: 4,
            roughness: 5,
            "your pleasure": 9,
            "pleasure factor": "oral",
            "his pleasure": 3,
            "his satisfaction": 5,
            rhythm: 500,
            tags: ["lesbian", "tribbing", "face sitting", "grinding", "dominant"],
            skill: "active sex",
            "skill level": 4,
            locations: ["bed", "couch"],
        },
        {
            name: "gentle face riding",
            flavor: "Hover above her and let her explore at her own pace.",
            position: "face sitting",
            athletics: 3,
            roughness: 1,
            "your pleasure": 7,
            "pleasure factor": "oral",
            "his pleasure": 2,
            "his satisfaction": 6,
            rhythm: 700,
            tags: ["lesbian", "tribbing", "face sitting", "gentle"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed"],
        },
        {
            name: "prone tribbing",
            flavor: "Pin her flat on her stomach and grind on top.",
            position: "tribbing",
            athletics: 6,
            roughness: 6,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 6,
            "his satisfaction": 7,
            rhythm: 480,
            tags: ["lesbian", "tribbing", "prone", "dominant", "body contact"],
            skill: "active sex",
            "skill level": 5,
            locations: ["bed"],
        },
    );

    // ============================================================
    // PASSIVE TRIBBING — NPC on top
    // ============================================================
    positions(
        char,
        "passive",
        "tribbing",
        {
            name: "she tribs you",
            flavor: "She presses her body against yours and grinds.",
            position: "tribbing",
            athletics: 2,
            roughness: 3,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 7,
            "his satisfaction": 5,
            rhythm: 600,
            tags: ["lesbian", "tribbing", "passive", "body contact", "kiss"],
            skill: "passive sex",
            "skill level": 2,
            locations: ["bed"],
        },
        {
            name: "she rides your face",
            flavor: "She sits on your face - just lie back and lick.",
            position: "face sitting",
            athletics: 2,
            roughness: 4,
            "your pleasure": 5,
            "pleasure factor": "oral",
            "his pleasure": 8,
            "his satisfaction": 6,
            rhythm: 500,
            tags: ["lesbian", "tribbing", "face sitting", "passive"],
            skill: "pussy eating",
            "skill level": 3,
            locations: ["bed", "couch"],
        },
        {
            name: "she grinds on you",
            flavor: "She straddles you and grinds down hard.",
            position: "tribbing",
            athletics: 3,
            roughness: 6,
            "your pleasure": 8,
            "pleasure factor": "both",
            "his pleasure": 9,
            "his satisfaction": 7,
            rhythm: 450,
            tags: ["lesbian", "tribbing", "passive", "grinding", "dominant npc"],
            skill: "passive sex",
            "skill level": 4,
            locations: ["bed"],
        },
    );

    // ============================================================
    // ACTIVE ORAL — Player eats NPC out
    // ============================================================
    positions(
        char,
        "active",
        "oral",
        {
            name: "eating her out",
            flavor: "Get between her legs and make her moan.",
            position: "cunnilingus",
            athletics: 4,
            roughness: 2,
            "your pleasure": 3,
            "pleasure factor": "oral",
            "his pleasure": 7,
            "his satisfaction": 6,
            rhythm: 450,
            tags: ["lesbian", "oral", "pussy eating", "eye contact"],
            skill: "pussy eating",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
        {
            name: "expert tongue work",
            flavor: "You know exactly where her clit is, and you're not letting go.",
            position: "cunnilingus",
            athletics: 6,
            roughness: 3,
            "your pleasure": 4,
            "pleasure factor": "oral",
            "his pleasure": 10,
            "his satisfaction": 9,
            rhythm: 380,
            tags: ["lesbian", "oral", "pussy eating", "clit focus", "grab thighs"],
            skill: "pussy eating",
            "skill level": 7,
            locations: ["bed", "couch"],
        },
        {
            name: "teasing licks",
            flavor: "Slow, deliberate licks - make her beg for more.",
            position: "cunnilingus",
            athletics: 2,
            roughness: 1,
            "your pleasure": 2,
            "pleasure factor": "oral",
            "his pleasure": 5,
            "his satisfaction": 4,
            rhythm: 900,
            tags: ["lesbian", "oral", "pussy eating", "tease", "slow"],
            skill: "pussy eating",
            "skill level": 1,
            locations: ["bed", "couch"],
        },
        {
            name: "69",
            flavor: "Eat each other out at the same time - mutual paradise.",
            position: "69",
            athletics: 5,
            roughness: 2,
            "your pleasure": 8,
            "pleasure factor": "oral",
            "his pleasure": 8,
            "his satisfaction": 7,
            rhythm: 400,
            tags: ["lesbian", "oral", "69", "pussy eating", "mutual"],
            skill: "pussy eating",
            "skill level": 5,
            locations: ["bed"],
        },
        {
            name: "tongue fucking",
            flavor: "Push your tongue as deep inside her as you can.",
            position: "cunnilingus",
            athletics: 7,
            roughness: 4,
            "your pleasure": 3,
            "pleasure factor": "oral",
            "his pleasure": 9,
            "his satisfaction": 8,
            rhythm: 350,
            tags: ["lesbian", "oral", "pussy eating", "deep", "grab butt"],
            skill: "pussy eating",
            "skill level": 6,
            locations: ["bed"],
        },
    );

    // ============================================================
    // PASSIVE ORAL — NPC eats player out
    // ============================================================
    positions(
        char,
        "passive",
        "oral",
        {
            name: "she eats you out",
            flavor: "Lie back and let her tongue do the talking.",
            position: "cunnilingus",
            athletics: 1,
            roughness: 1,
            "your pleasure": 8,
            "pleasure factor": "oral",
            "his pleasure": 3,
            "his satisfaction": 4,
            rhythm: 500,
            tags: ["lesbian", "oral", "receiving", "passive"],
            skill: "orgasm control",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
        {
            name: "intense cunnilingus",
            flavor: "She's eating you out like her life depends on it.",
            position: "cunnilingus",
            athletics: 3,
            roughness: 5,
            "your pleasure": 10,
            "pleasure factor": "oral",
            "his pleasure": 4,
            "his satisfaction": 3,
            rhythm: 350,
            tags: ["lesbian", "oral", "receiving", "intense", "grab her hair"],
            skill: "orgasm control",
            "skill level": 6,
            locations: ["bed"],
        },
        {
            name: "lazy 69",
            flavor: "She's on top, eating you out while you return the favour from below.",
            position: "69",
            athletics: 3,
            roughness: 2,
            "your pleasure": 7,
            "pleasure factor": "oral",
            "his pleasure": 7,
            "his satisfaction": 6,
            rhythm: 500,
            tags: ["lesbian", "oral", "69", "passive", "mutual"],
            skill: "pussy eating",
            "skill level": 4,
            locations: ["bed"],
        },
        {
            name: "she teases you",
            flavor: "Barely-there licks that drive you absolutely insane.",
            position: "cunnilingus",
            athletics: 1,
            roughness: 1,
            "your pleasure": 6,
            "pleasure factor": "oral",
            "his pleasure": 2,
            "his satisfaction": 5,
            rhythm: 800,
            tags: ["lesbian", "oral", "receiving", "tease", "slow"],
            skill: "orgasm control",
            "skill level": 3,
            locations: ["bed", "couch"],
        },
    );

    // ============================================================
    // ACTIVE FINGERING — Player fingers NPC
    // ============================================================
    positions(
        char,
        "active",
        "fingering",
        {
            name: "fingering her",
            flavor: "Slide your fingers inside her and curl them just right.",
            position: "fingering",
            athletics: 3,
            roughness: 2,
            "your pleasure": 2,
            "pleasure factor": "none",
            "his pleasure": 7,
            "his satisfaction": 5,
            rhythm: 500,
            tags: ["lesbian", "fingering", "eye contact", "kiss"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
        {
            name: "finger blasting",
            flavor: "Hard and fast - she's gripping the sheets.",
            position: "fingering",
            athletics: 7,
            roughness: 7,
            "your pleasure": 3,
            "pleasure factor": "none",
            "his pleasure": 9,
            "his satisfaction": 7,
            rhythm: 300,
            tags: ["lesbian", "fingering", "rough", "fast"],
            skill: "active sex",
            "skill level": 6,
            locations: ["bed", "couch"],
        },
        {
            name: "fingers and tongue",
            flavor: "Lick her clit while your fingers work inside.",
            position: "fingering",
            athletics: 5,
            roughness: 3,
            "your pleasure": 4,
            "pleasure factor": "oral",
            "his pleasure": 10,
            "his satisfaction": 9,
            rhythm: 420,
            tags: ["lesbian", "fingering", "oral", "combo", "clit focus"],
            skill: "pussy eating",
            "skill level": 5,
            locations: ["bed"],
        },
        {
            name: "gentle fingering",
            flavor: "Slow, careful strokes - find her g-spot.",
            position: "fingering",
            athletics: 2,
            roughness: 1,
            "your pleasure": 2,
            "pleasure factor": "none",
            "his pleasure": 6,
            "his satisfaction": 6,
            rhythm: 700,
            tags: ["lesbian", "fingering", "gentle", "intimate", "kiss neck"],
            skill: "active sex",
            "skill level": 1,
            locations: ["bed", "couch"],
        },
        {
            name: "reach around fingering",
            flavor: "Spooning her while your hand works between her legs.",
            position: "fingering",
            athletics: 3,
            roughness: 2,
            "your pleasure": 3,
            "pleasure factor": "none",
            "his pleasure": 7,
            "his satisfaction": 6,
            rhythm: 550,
            tags: ["lesbian", "fingering", "spooning", "reach around", "intimate"],
            skill: "active sex",
            "skill level": 3,
            locations: ["bed"],
        },
    );

    // ============================================================
    // PASSIVE FINGERING — NPC fingers player
    // ============================================================
    positions(
        char,
        "passive",
        "fingering",
        {
            name: "she fingers you",
            flavor: "Her fingers find exactly the right spot inside you.",
            position: "fingering",
            athletics: 1,
            roughness: 2,
            "your pleasure": 7,
            "pleasure factor": "both",
            "his pleasure": 3,
            "his satisfaction": 5,
            rhythm: 500,
            tags: ["lesbian", "fingering", "passive", "intimate"],
            skill: "orgasm control",
            "skill level": 3,
            locations: ["bed", "couch"],
        },
        {
            name: "she finger blasts you",
            flavor: "She's not being gentle. You're gripping the sheets.",
            position: "fingering",
            athletics: 2,
            roughness: 7,
            "your pleasure": 9,
            "pleasure factor": "both",
            "his pleasure": 5,
            "his satisfaction": 7,
            rhythm: 300,
            tags: ["lesbian", "fingering", "passive", "rough", "fast"],
            skill: "orgasm control",
            "skill level": 6,
            locations: ["bed"],
        },
        {
            name: "she fingers you from behind",
            flavor: "She spoons you and slides her hand between your legs.",
            position: "fingering",
            athletics: 1,
            roughness: 2,
            "your pleasure": 6,
            "pleasure factor": "both",
            "his pleasure": 3,
            "his satisfaction": 6,
            rhythm: 600,
            tags: ["lesbian", "fingering", "passive", "spooning", "intimate"],
            skill: "passive sex",
            "skill level": 2,
            locations: ["bed"],
        },
    );

    // ============================================================
    // ACTIVE TOYS — Player uses toy ON the NPC
    // ============================================================
    positions(
        char,
        "active",
        "toys",
        // --- STRAP-ON: Player wears, fucks NPC ---
        {
            name: "strap-on missionary",
            flavor: "Pin her down and fuck her properly.",
            position: "missionary",
            athletics: 6,
            roughness: 5,
            "your pleasure": 4,
            "pleasure factor": "none",
            "his pleasure": 8,
            "his satisfaction": 7,
            rhythm: 480,
            tags: ["lesbian", "strap-on", "missionary", "eye contact", "kiss"],
            skill: "active sex",
            "skill level": 5,
            locations: ["bed"],
        },
        {
            name: "strap-on doggystyle",
            flavor: "Bend her over and rail her from behind.",
            position: "doggystyle",
            athletics: 7,
            roughness: 7,
            "your pleasure": 4,
            "pleasure factor": "none",
            "his pleasure": 9,
            "his satisfaction": 8,
            rhythm: 420,
            tags: ["lesbian", "strap-on", "doggystyle", "grab hips", "dominant"],
            skill: "active sex",
            "skill level": 6,
            locations: ["bed", "couch"],
        },
        {
            name: "slow strap-on",
            flavor: "Take it slow - make her feel every stroke.",
            position: "missionary",
            athletics: 3,
            roughness: 2,
            "your pleasure": 3,
            "pleasure factor": "none",
            "his pleasure": 6,
            "his satisfaction": 5,
            rhythm: 750,
            tags: ["lesbian", "strap-on", "slow", "intimate", "eye contact"],
            skill: "active sex",
            "skill level": 3,
            locations: ["bed"],
        },
        {
            name: "prone bone with strap",
            flavor: "Pin her flat and grind deep.",
            position: "prone",
            athletics: 7,
            roughness: 8,
            "your pleasure": 5,
            "pleasure factor": "none",
            "his pleasure": 9,
            "his satisfaction": 8,
            rhythm: 380,
            tags: ["lesbian", "strap-on", "prone", "dominant", "body contact"],
            skill: "active sex",
            "skill level": 7,
            locations: ["bed"],
        },
        // --- DILDO: Used on NPC ---
        {
            name: "dildo play",
            flavor: "Work the toy in and out of her slowly.",
            position: "dildo",
            athletics: 3,
            roughness: 3,
            "your pleasure": 2,
            "pleasure factor": "none",
            "his pleasure": 7,
            "his satisfaction": 6,
            rhythm: 500,
            tags: ["lesbian", "dildo", "penetration"],
            skill: "active sex",
            "skill level": 3,
            locations: ["bed", "couch"],
        },
        {
            name: "double-ended dildo",
            flavor: "One toy, two girls - meet in the middle.",
            position: "scissoring",
            athletics: 6,
            roughness: 4,
            "your pleasure": 8,
            "pleasure factor": "length",
            "his pleasure": 8,
            "his satisfaction": 9,
            rhythm: 520,
            tags: ["lesbian", "double-ended", "dildo", "scissoring", "shared"],
            skill: "active sex",
            "skill level": 6,
            locations: ["bed"],
        },
        {
            name: "spooning with dildo",
            flavor: "Cuddle close and slide the toy inside her.",
            position: "spooning",
            athletics: 3,
            roughness: 1,
            "your pleasure": 4,
            "pleasure factor": "none",
            "his pleasure": 7,
            "his satisfaction": 6,
            rhythm: 700,
            tags: ["lesbian", "dildo", "spooning", "intimate", "kiss neck"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed"],
        },
        // --- WAND / VIBRATOR: Used on NPC ---
        {
            name: "wand massage",
            flavor: "Press the vibrating wand against her and watch her melt.",
            position: "massage",
            athletics: 2,
            roughness: 1,
            "your pleasure": 2,
            "pleasure factor": "none",
            "his pleasure": 9,
            "his satisfaction": 5,
            rhythm: 800,
            tags: ["lesbian", "wand", "tease", "gentle"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
        {
            name: "vibrator tease",
            flavor: "Hold the buzzing toy against her and watch her squirm.",
            position: "vibrator",
            athletics: 2,
            roughness: 1,
            "your pleasure": 2,
            "pleasure factor": "none",
            "his pleasure": 8,
            "his satisfaction": 6,
            rhythm: 700,
            tags: ["lesbian", "vibrator", "tease"],
            skill: "active sex",
            "skill level": 2,
            locations: ["bed", "couch"],
        },
    );

    // ============================================================
    // PASSIVE TOYS — NPC uses toy ON the player
    // ============================================================
    positions(
        char,
        "passive",
        "toys",
        // --- STRAP-ON: NPC wears, fucks player ---
        {
            name: "she straps you missionary",
            flavor: "She pins you down and fucks you face to face.",
            position: "missionary",
            athletics: 3,
            roughness: 5,
            "your pleasure": 7,
            "pleasure factor": "length",
            "his pleasure": 7,
            "his satisfaction": 7,
            rhythm: 480,
            tags: ["lesbian", "strap-on", "passive", "missionary", "eye contact"],
            skill: "passive sex",
            "skill level": 4,
            locations: ["bed"],
        },
        {
            name: "she straps you doggystyle",
            flavor: "On all fours while she pounds you from behind.",
            position: "doggystyle",
            athletics: 3,
            roughness: 6,
            "your pleasure": 7,
            "pleasure factor": "length",
            "his pleasure": 7,
            "his satisfaction": 7,
            rhythm: 450,
            tags: ["lesbian", "strap-on", "passive", "doggystyle", "all fours"],
            skill: "passive sex",
            "skill level": 4,
            locations: ["bed"],
        },
        {
            name: "rough strap-on doggystyle",
            flavor: "She's not holding back - grab the sheets and take it.",
            position: "doggystyle",
            athletics: 5,
            roughness: 9,
            "your pleasure": 9,
            "pleasure factor": "length",
            "his pleasure": 8,
            "his satisfaction": 8,
            rhythm: 350,
            tags: ["lesbian", "strap-on", "passive", "rough", "grab hair", "spank"],
            skill: "passive sex",
            "skill level": 7,
            locations: ["bed"],
        },
        {
            name: "she rides you with strap",
            flavor: "She straddles you and rides the strap - she's in complete control.",
            position: "cowgirl",
            athletics: 2,
            roughness: 5,
            "your pleasure": 8,
            "pleasure factor": "length",
            "his pleasure": 5,
            "his satisfaction": 6,
            rhythm: 480,
            tags: ["lesbian", "strap-on", "passive", "cowgirl", "dominant npc"],
            skill: "passive sex",
            "skill level": 4,
            locations: ["bed"],
        },
        {
            name: "prone strap-on",
            flavor: "Lie flat while she fucks you from on top.",
            position: "prone",
            athletics: 1,
            roughness: 6,
            "your pleasure": 8,
            "pleasure factor": "length",
            "his pleasure": 6,
            "his satisfaction": 7,
            rhythm: 420,
            tags: ["lesbian", "strap-on", "passive", "prone", "body weight"],
            skill: "passive sex",
            "skill level": 5,
            locations: ["bed"],
        },
        // --- DILDO: NPC uses on player ---
        {
            name: "she uses dildo on you",
            flavor: "She works the toy in and out while kissing your neck.",
            position: "dildo",
            athletics: 1,
            roughness: 3,
            "your pleasure": 7,
            "pleasure factor": "length",
            "his pleasure": 3,
            "his satisfaction": 5,
            rhythm: 500,
            tags: ["lesbian", "dildo", "passive", "penetration"],
            skill: "passive sex",
            "skill level": 3,
            locations: ["bed"],
        },
        {
            name: "double-ended passive",
            flavor: "She pushes the shared toy between you - you both feel every inch.",
            position: "scissoring",
            athletics: 4,
            roughness: 3,
            "your pleasure": 8,
            "pleasure factor": "length",
            "his pleasure": 8,
            "his satisfaction": 8,
            rhythm: 550,
            tags: ["lesbian", "double-ended", "dildo", "passive", "scissoring", "shared"],
            skill: "passive sex",
            "skill level": 5,
            locations: ["bed"],
        },
        // --- WAND / VIBRATOR: NPC uses on player ---
        {
            name: "wand on you",
            flavor: "She presses the vibrating wand against you - try not to lose it.",
            position: "massage",
            athletics: 1,
            roughness: 1,
            "your pleasure": 9,
            "pleasure factor": "both",
            "his pleasure": 2,
            "his satisfaction": 5,
            rhythm: 800,
            tags: ["lesbian", "wand", "passive", "overwhelming"],
            skill: "orgasm control",
            "skill level": 3,
            locations: ["bed", "couch"],
        },
        {
            name: "vibrator on you",
            flavor: "She holds the buzzing toy against you - you're losing control.",
            position: "vibrator",
            athletics: 1,
            roughness: 1,
            "your pleasure": 9,
            "pleasure factor": "both",
            "his pleasure": 2,
            "his satisfaction": 4,
            rhythm: 700,
            tags: ["lesbian", "vibrator", "passive", "overwhelming"],
            skill: "orgasm control",
            "skill level": 4,
            locations: ["bed", "couch"],
        },
    );

    // Register this character's video slugs. LESBIAN_VIDEO_SLUGS is declared below,
    // but every call to this function runs after that declaration has executed.
    const slugCharMap = window.GE.position_database.get(char);
    if (slugCharMap) {
        for (const type of window.GE.position_types) {
            const typeMap = slugCharMap.get(type);
            if (!typeMap) continue;
            for (const subtype of LESBIAN_SUBTYPES) {
                const subtypeMap = typeMap.get(subtype);
                if (!subtypeMap) continue;
                subtypeMap.forEach((position, posId) => {
                    const slug = LESBIAN_VIDEO_SLUGS[position.get("name")];
                    if (slug) window.GE.registerLesbianedVideoSlug(posId, slug);
                });
            }
        }
    }
}
window.GE.registerLesbianedPositionsFor = registerLesbianedPositionsFor;

// ═══════════════════════════════════════════════════════════════════════════
//  VIDEO SLUG REGISTRATION
//  Maps position names → directory slugs for the media resolution system.
//  Position ID format: "{char} {type} {subtype} {name}"
//  We register using just the name part since the subtype is already
//  encoded in the directory structure.
// ═══════════════════════════════════════════════════════════════════════════

// Positions map many-to-one onto 14 shared clip POOLS (media deep cut, 2026-08-08):
// scissoring 2, tribbing 2, oral 3, fingering 2, toys 5. Positions stay mechanically
// distinct (stats, skills, prose); only the video pool is shared. Pool dirs hold one
// variant per unordered race combo: bedroom/<pool>/<combo>/1.mp4.
const LESBIAN_VIDEO_SLUGS = {
    // Scissoring — standard vs rough
    "basic scissoring":           "scissoring/standard",
    "slow scissoring":            "scissoring/standard",
    "standing scissoring":        "scissoring/standard",
    "she scissors you":           "scissoring/standard",
    "aggressive scissoring":      "scissoring/rough",
    "rough scissoring":           "scissoring/rough",
    // Tribbing — body grinding vs face riding
    "gentle tribbing":            "tribbing/grind",
    "intense tribbing":           "tribbing/grind",
    "prone tribbing":             "tribbing/grind",
    "she tribs you":              "tribbing/grind",
    "she grinds on you":          "tribbing/grind",
    "face riding":                "tribbing/face-riding",
    "gentle face riding":         "tribbing/face-riding",
    "she rides your face":        "tribbing/face-riding",
    // Oral — giving vs receiving vs 69
    "eating her out":             "oral/giving",
    "expert tongue work":         "oral/giving",
    "teasing licks":              "oral/giving",
    "tongue fucking":             "oral/giving",
    "she eats you out":           "oral/receiving",
    "intense cunnilingus":        "oral/receiving",
    "she teases you":             "oral/receiving",
    "69":                         "oral/69",
    "lazy 69":                    "oral/69",
    // Fingering — giving vs receiving
    "fingering her":              "fingering/giving",
    "finger blasting":            "fingering/giving",
    "fingers and tongue":         "fingering/giving",
    "gentle fingering":           "fingering/giving",
    "reach around fingering":     "fingering/giving",
    "she fingers you":            "fingering/receiving",
    "she finger blasts you":      "fingering/receiving",
    "she fingers you from behind":"fingering/receiving",
    // Toys — strap-on giving / strap-on receiving / dildo / double-ended / vibe
    "strap-on missionary":        "toys/strapon-giving",
    "strap-on doggystyle":        "toys/strapon-giving",
    "slow strap-on":              "toys/strapon-giving",
    "prone bone with strap":      "toys/strapon-giving",
    "she straps you missionary":  "toys/strapon-receiving",
    "she straps you doggystyle":  "toys/strapon-receiving",
    "rough strap-on doggystyle":  "toys/strapon-receiving",
    "she rides you with strap":   "toys/strapon-receiving",
    "prone strap-on":             "toys/strapon-receiving",
    "dildo play":                 "toys/dildo",
    "spooning with dildo":        "toys/dildo",
    "she uses dildo on you":      "toys/dildo",
    "double-ended dildo":         "toys/double-ended",
    "double-ended passive":       "toys/double-ended",
    "wand massage":               "toys/vibe",
    "vibrator tease":             "toys/vibe",
    "wand on you":                "toys/vibe",
    "vibrator on you":            "toys/vibe",
};

// Register positions + slugs for the ten core playable characters at load.
// Modded characters are added on demand via GE.registerLesbianedPositionsFor.
for (const char of LESBIAN_CHARACTERS) {
    registerLesbianedPositionsFor(char);
}

console.log("[Lesbianed Positions] Registered " +
    window.GE.lesbianed_video_slugs.size + " video slugs.");
